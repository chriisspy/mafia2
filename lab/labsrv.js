/* ================= THE LAB'S OWN BANK (24 Dec 2026, his ask: "allow me to give myself coins, max pickaxes, max rods, everything. Make it so I can
   genuinely test every feature") =================
   THE LAB ONLY (LABLOCAL): index.html loads this file nowhere else. The lab used to ask the real server, which gives a nameless new player nothing
   ("Not allowed."). Now it runs the game's own server code right here on the page (labsrvcode.js, made from functions/ by tools/make_labsrv.py), with a
   pretend database kept on this phone. So a case, the wheel, a pickaxe, a rod, a pet all work by the real rules and prices, and nothing
   goes to the live game.
   ONE PURSE. Some lab files keep pretend numbers of their own (the mine LABM, the lake LABF, the ship NVL, wood and stone in build.js). pull() reads all of
   them into the wallet before an op, push() writes the wallet back into all of them after it, so they can never disagree.
     labSrv(op, d) = one op (srvAsk in index.html asks it)     LABBANK.edit(w => ...) = change the wallet     LABBANK.give(what) = the GIVE ME buttons (labgo.js) */
(() => {
  if (typeof LABLOCAL === 'undefined' || !LABLOCAL) return;
  const KEY = 'm2lab_bank', ME = 'labme', copy = v => v == null ? null : JSON.parse(JSON.stringify(v));
  let ROOT = {}, had = false; try { const s = JSON.parse(LABSTORE.getItem(KEY) || 'null'); if (s && s.wallet && s.wallet[ME]) { ROOT = s; had = true; } } catch (e) {}
  let saved = '', saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); };
  const saveNow = () => { try { const s = JSON.stringify(ROOT, (k, v) => k === 'worlds' || k === 'photobig' || k === 'crylog' || k === 'flags' || k === 'device' ? undefined : v); if (s !== saved) { LABSTORE.setItem(KEY, s); saved = s; } } catch (e) {} };

  /* ---------- a pretend database: the parts of Firebase's that functions/*.js use ---------- */
  const parts = p => String(p || '').split('/').filter(Boolean);
  const clean = v => { if (v == null) return null; if (typeof v !== 'object') return v; if (Array.isArray(v)) return v.length ? v.map(clean) : null;   // the real one drops what is empty
    const o = {}; let n = 0; for (const k of Object.keys(v)) { const q = clean(v[k]); if (q != null) { o[k] = q; n++; } } return n ? o : null; };
  const peek = p => { let o = ROOT; for (const k of p) { if (o == null || typeof o !== 'object') return null; o = o[k]; } return o == null ? null : o; };
  const poke = (p, v) => { v = clean(copy(v)); if (!p.length) { ROOT = v || {}; return save(); } let o = ROOT; for (const k of p.slice(0, -1)) { if (o[k] == null || typeof o[k] !== 'object') { if (v == null) return; o[k] = {}; } o = o[k]; }
    if (v == null) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v; save(); };
  /* a world, a lobby, another player's name: read from the real place (never written there) */
  const far = async p => { const v = peek(p); if (v != null || !/^(worlds|lobbies|profiles|usernames|users)$/.test(p[0] || '') || p.length < 2) return v;
    try { if (typeof NET === 'undefined' || !NET.db || !NET.uid) return null; return (await NET.db.ref(p.map(k => k === ME ? NET.uid : k).join('/')).get()).val(); } catch (e) { return null; } };
  const snap = (v, key) => ({key, val: () => copy(v), exists: () => v != null, child: q => { let o = v; for (const k of parts(q)) o = o == null ? null : o[k]; return snap(o == null ? null : o, q); }});
  let ids = 0;
  const ref = path => { const p = parts(path), R = {key: p[p.length - 1] || null, child: q => ref(p.concat(parts(q)).join('/')), get: async () => snap(await far(p), R.key),
      set: async v => poke(p, v), remove: async () => poke(p, null), update: async o => { for (const k of Object.keys(o || {})) poke(p.concat(parts(k)), o[k]); },
      push: v => { const r = ref(p.concat('-lab' + Date.now().toString(36) + (ids++).toString(36)).join('/')); if (v !== undefined) poke(parts(path).concat(r.key), v); r.then = undefined; return v === undefined ? r : Promise.resolve(r); },
      transaction: async fn => { const c = copy(await far(p)), v = fn(c); if (v === undefined) return {committed: false, snapshot: snap(peek(p), R.key)}; poke(p, v); return {committed: true, snapshot: snap(peek(p), R.key)}; }};
    R.once = R.get; return R; };
  const DB = {ref};

  /* ---------- the server's own files, each run once ---------- */
  class HttpsError extends Error { constructor(code, m) { super(m || code); this.code = code; } }
  let store = null; class ALS { getStore() { return store; } run(s, f) { store = s; return f(); } }   // (ops run one at a time here: labSrv's queue)
  const Buf = {from: b64 => { const s = atob(b64), a = Uint8Array.from(s, c => c.charCodeAt(0)), D = new DataView(a.buffer); return {length: a.length, readUInt32BE: o => D.getUint32(o), toString: (e, i, j) => s.slice(i, j)}; }};
  const G = {}, SHIM = {'firebase-functions/v2/https': {onCall: (o, f) => f || o, onRequest: (o, f) => f || o, HttpsError}, 'firebase-functions/params': {defineSecret: () => ({value: () => ''})},
    'firebase-admin': {initializeApp() {}, database: Object.assign(() => DB, {ServerValue: {TIMESTAMP: 0}})}, async_hooks: {AsyncLocalStorage: ALS}, 'node:async_hooks': {AsyncLocalStorage: ALS}, './coins.js': () => ({ops: {}, hook() {}})};
  const MOD = {}, need = n => { if (SHIM[n]) return SHIM[n]; const k = window.LABSRV_CODE[n] ? n : n + '.js'; if (MOD[k]) return MOD[k].exports; const f = window.LABSRV_CODE[k]; if (!f) throw new Error('not in the lab: ' + n);
    const m = MOD[k] = {exports: {}}; f(m, m.exports, need, G, Buf, undefined); return m.exports; };
  let ACT = null; const act = () => ACT || (ACT = need('./index.js').act);

  /* ---------- one purse ---------- */
  const ready = () => typeof KIT !== 'undefined' && typeof LABM !== 'undefined' && typeof GOLD !== 'undefined' && typeof LABF !== 'undefined' && typeof NVL !== 'undefined' && typeof PQ !== 'undefined' && !!window.matLab && !!window.invLabIu && !!window.petsLab;
  const lsSet = (k, v) => { try { LABSTORE.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const W = () => (ROOT.wallet || {})[ME];
  function pull() { const w = W(); if (!w || !B.on) return; const K = w.kit = w.kit || {};
    w.c = Math.max(0, coins | 0); K.gold = LABM.gold | 0; K.cry = LABM.cry | 0; K.pick = LABM.pick | 0; K.gb = LABM.gb | 0; if (LABM.sm) K.sm = copy(LABM.sm); else delete K.sm; if (LABM.smd) K.smd = LABM.smd;
    K.rods = {}; for (const r of KIT.rods) K.rods[r] = 1; K.bait = KIT.bait | 0; K.bag = copy(KIT.bag) || []; K.fc = Object.assign({}, K.fc, LABF.fc);
    const m = matHave(); K.stone = m.stone | 0; K.wood = m.wood | 0; if (m.axe) K.axe = 1; else delete K.axe; K.iron = NV.iron | 0; K.iu = invLabIu(); if (window.invPt) K.pt = copy(invPt());
    w.own = {}; for (const id of OWNED) if (!LABOWN.has(id)) w.own[id] = 1; w.dec = Object.assign({}, WALLET.dec); w.pq = PQ.s | 0; if (LABM.q) w.q = copy(LABM.q); }
  function push() { const w = copy(W()); if (!w) return; const K = w.kit = w.kit || {}; if (LABM.q && w.q && w.q.mt) LABM.q.mt = copy(w.q.mt);
    GOLD.local = true; LABM.gold = GOLD.n = K.gold | 0; LABM.cry = GOLD.cry = K.cry | 0; LABM.pick = GOLD.pick = Math.min(MR.picks.length - 1, K.pick | 0); LABM.gb = K.gb | 0; LABM.sm = K.sm || null; GOLD.job = LABM.sm; LABM.smd = GOLD.smd = +K.smd || 0; if (w.mine) LABM.mine = copy(w.mine); else delete LABM.mine;
    LABF.bag = copy(K.bag) || []; LABF.rods = Object.keys(K.rods || {}); NVL.iron = NV.iron = K.iron | 0; nvSave(); matLab(!!K.axe, K.stone | 0, K.wood | 0); invLabIu(K.iu | 0);
    lsSet('m2lab_mine', LABM); lsSet('m2lab_fish', LABF);
    WALLET.uid = WALLET.uid || ME; walletApply(w); labBait(LABM.gb); goldChip(); if (typeof glimPaint === 'function') glimPaint(); }

  /* ---------- the ops ---------- */
  /* (these are about real other people: they still ask the real server, as before) */
  const REAL = /^(setName|friend\w*|gift\w*|haunt\w*|dev\w+|bjt|proj\w*|perkSync|lb\w*)$/;
  let line = Promise.resolve();
  async function one(op, d) { await B.up; pull();
    if (op === 'lab') { const w = W(); if (d.what === 'coins') w.c += 500; else if (d.what === 'bait') w.kit.bait = 99; else if (d.what === 'unlock' || d.what === 'lock') labOwn(d.what === 'unlock'); push(); save(); return {}; }
    delete ROOT.device; let r; try { r = await act()({auth: {uid: ME, token: {}}, data: Object.assign({}, copy(d), {op, dev: 'labphone1', devName: 'Lab', cp: undefined})}); } finally { store = null; }
    push(); saveNow(); return copy(r) || {}; }
  window.labSrv = (op, d) => { const p = line.then(() => one(op, d || {})); line = p.catch(() => {}); return p; };
  window.labSrv.has = op => !REAL.test(op);

  /* ---------- GIVE ME ---------- */
  const edit = f => { const p = line.then(() => B.up).then(() => { pull(); f(W()); push(); saveNow(); }); line = p.catch(e => console.error(e)); return p; };
  const C = () => need('./catalog.json');
  const GIVE = {
    coins: (w, n) => { w.c += n; }, cry: (w, n) => { w.kit.cry = (w.kit.cry | 0) + n; }, gold: (w, n) => { w.kit.gold = (w.kit.gold | 0) + n; },
    pick: (w, n) => { w.kit.pick = n == null ? MR.picks.length - 1 : n; }, ores: w => { w.kit.or = {obs: 20, emb: 20, moss: 20, steel: 10, king: 6}; }, gear: w => { w.kit.cg = {stew: 5, heal: 5, swift: 5, luck: 5, rope: 5}; w.kit.arm = Math.max(w.kit.arm | 0, 2); },
    arms: w => { w.kit.sw = 5; w.kit.bw = 4; w.kit.arm = 3; }, noarms: w => { for (const k of ['sw', 'bw', 'arm', 'hd']) delete w.kit[k]; },
    camp: w => { w.mine = Object.assign({}, w.mine, {lv: 15, t: Date.now(), g: 0, v: 2}); },
    nogear: w => { delete w.kit.cg; delete w.kit.arm; delete w.kit.lk; }, golem: w => { need('./mine.js').MR.golem.odds = MR.golem.odds = 1; for (const l of Object.values((w.mn || {}).L || {})) if (l) delete l.kg; }, chest: w => { delete w.kit.ch20; delete w.kit.hq; delete w.kit.ring; }, hq: (w, n) => { w.kit.ch20 = 1; w.kit.hq = {s: Math.min(4, n), p: n >= 2 ? 7 : 0}; w.kit.gold = Math.max(w.kit.gold | 0, 600); if (n < 4) delete w.kit.ring; }, rods: w => { w.kit.rods = {}; for (const r of RODS) w.kit.rods[r.id] = 1; w.kit.bait = 99; w.kit.gb = MR.bait.max; },
    mats: w => { const K = w.kit; K.axe = 1; K.wood = Math.max(K.wood | 0, 96); K.stone = Math.max(K.stone | 0, 96); K.iron = Math.max(K.iron | 0, 64); }, bag: w => { w.kit.iu = INV_RULES.UPG.length; },
    pets: w => { w.pets = {alien: 1, chicken: 1, golem: 1, dragon: 1, kraken: 1}; }, shop: w => { w.cx = Object.assign({}, w.cx, window.cxLabAll ? cxLabAll() : {}); w.maker = 1; },
    decor: w => { w.dec = w.dec || {}; for (const q of C().decor) w.dec[q.id] = Math.max(w.dec[q.id] | 0, 3); }, cases: w => { w.fc = {}; for (const k of Object.keys(C().cases)) w.fc[k] = 5; w.day = Object.assign({}, w.day); delete w.day.s; delete w.day.c; },
    parts: (w, n) => { const p = w.kit.pt = {}; for (const k of need('./mystic.js').JARS) p[k] = n == null ? 20 : n; },
    oriel: (w, n) => { if (!n) { delete w.my; try { LABSTORE.removeItem('m2_oriel'); } catch (e) {} } else { w.my = Object.assign({}, w.my, {s: n}); } },   // the story of Oriel: from the start, or at step n (functions/mystic.js)
    lights: (w, n) => { w.my = Object.assign({}, w.my, {l: n}); delete w.my.d; },
    wood: w => { delete w.gw; }};   // everything in the Glowwood can be searched again (functions/wood.js)
  const all = (w, rich) => { if (w.c < rich) w.c = rich; if ((w.kit.cry | 0) < 200) w.kit.cry = 200; if ((w.kit.gold | 0) < 1000) w.kit.gold = 1000; for (const k of ['pick', 'rods', 'mats', 'bag', 'pets', 'shop', 'decor', 'cases']) GIVE[k](w); };
  const best = () => { KIT.rod = RODS[RODS.length - 1].id; kitSave(); };   // the best rod in his hand, and remembered
  const B = window.LABBANK = {on: false, edit, wallet: () => { pull(); return copy(W()); }, code: () => act() && need('./index.js'),
    give: async (what, n) => { if (what === 'all') { labOwn(true); await edit(w => all(w, 1000000)); best(); }
      else if (what === 'none') { labOwn(false); await edit(w => { const own = {}; for (const id of C().start) own[id] = 1; LABM.pick = GOLD.pick = 0; for (const k of Object.keys(w)) delete w[k];
          Object.assign(w, {c: 0, own, kit: {rods: {twig: 1}, bait: 10, bag: []}, day: {}, ts: Date.now(), born: Date.now()}); KIT.rod = 'twig'; }); kitSave(); }
      else { await edit(w => GIVE[what](w, n)); if (what === 'rods') best(); } if (typeof sfx === 'function') sfx('coin'); }};
  B.up = (async () => { while (!ready() || !window.LABSRV_CODE) await new Promise(r => setTimeout(r, 60));
    act(); if (!had) { await need('./index.js').act({auth: {uid: ME, token: {}}, data: {op: 'init', dev: 'labphone1'}}); store = null; const w = W(); w.kit = w.kit || {}; all(w, 100000); }   // the first time: rich, with every tool, so nothing is shut
    if (LABM.q) W().q = copy(LABM.q); if (!had && LABF.bag) W().kit.bag = copy(LABF.bag); push(); if (!had) best(); B.on = true; saveNow(); })();
  B.up.catch(e => console.error('labsrv', e));
  /* what the pretend parts change by themselves (a chest's coins, a sale at the lake) is kept too */
  let sig = ''; const keep = () => { if (!B.on) return; pull(); const s = JSON.stringify(W()); if (s !== sig) { sig = s; saveNow(); } };
  setInterval(keep, 2000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') keep(); });
})();
