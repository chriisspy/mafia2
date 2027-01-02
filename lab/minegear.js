/* minegear.js: WHAT THE CAMP SELLS, and the way into the camp (24 Dec 2026, his ask: people waiting at level 15, "a checkpoint where they can step aside and stay safe out of the mine, and they can buy some gear": armour, food, potions).
   The coins, the counts and the armour are the server's (functions/mine.js campbuy, campuse; prices MR.camp there). Here:
     MGEAR.ITEMS, have(id), buy(id), use(id), icon(id, scale), on(fn)   the camp's shop (minecamp.js) is made from these
     the belt: one round button over the pickaxe, only when there is something in it. It opens a row of what you carry; a tap uses one
     the doorway on level 15: MN.camp = [gx, gy], a wall square chosen by functions/minegen.js. Walk into it, or tap it */
window.MGEAR = (() => {
  const C = {max: 5, luckMs: 300000, swiftMs: 60000}, IT = [
    {id: 'stew', name: 'Miner\'s Stew', kind: 'food', price: 150, does: 'Gives back 1 heart'},
    {id: 'heal', name: 'Healing Potion', kind: 'potion', price: 400, does: 'Gives back every heart'},
    {id: 'swift', name: 'Swift Potion', kind: 'potion', price: 300, does: 'Walk faster for 1 minute'},
    {id: 'luck', name: 'Lucky Potion', kind: 'potion', price: 600, does: 'Twice the crystals for 5 minutes'},
    {id: 'rope', name: 'Camp Rope', kind: 'food', price: 250, does: 'Brings you back to camp'},
    {id: 'vest', name: 'Padded Vest', kind: 'armour', price: 2000, does: '1 more heart, for good'},
    {id: 'plate', name: 'Steel Plate', kind: 'armour', price: 8000, does: '2 more hearts, for good', needs: 'vest'}].map(q => ({max: q.kind === 'armour' ? 1 : C.max, ...q}));
  const by = Object.fromEntries(IT.map(q => [q.id, q])), subs = [], G = () => GOLD.kit, S = {swift: 0, open: false, busy: false, sig: ''}, now = () => Date.now() + (MN.off || 0);
  for (const q of IT) load('mitem/' + q.id, `assets/mine/items/${q.id}.png`).catch(() => {});
  const have = id => id === 'vest' ? (G().arm | 0) >= 1 ? 1 : 0 : id === 'plate' ? (G().arm | 0) >= 2 ? 1 : 0 : (G().cg && G().cg[id]) | 0;
  const icon = (id, sc = 2) => oreImg(id, sc), tell = () => { for (const f of subs) try { f(); } catch (e) { console.warn(e); } };
  const srvOp = (op, d) => labMine(op) || !GOLD.local ? srv(op, d) : Promise.reject(new Error('No connection. Try again.'));
  async function buy(id) { const r = await srvOp('campbuy', {id}); if (r) { if (r.arm) G().arm = r.arm; else if (r.n != null) (G().cg = G().cg || {})[id] = r.n; } sfx('coin'); if (r && r.arm) { mineHeal(); } S.sig = ''; tell(); return r; }

  /* ---------- using one ---------- */
  const inMine = () => { const m = WL.me; return !!m && m.loc === MINE; }, max = () => heartsMax(), brews = () => window.ORIEL ? ORIEL.carry() : [], brewOk = () => { const m = WL.me; return !!m && typeof FOREST !== 'undefined' && m.loc === FOREST; };   /* Oriel's brews hang on the belt too (oriel.js), also in the Forgotten Forest */
  const why = id => (id === 'stew' || id === 'heal') && MN.hp >= max() ? 'You have all your hearts.' : id === 'swift' && S.swift > performance.now() + 3000 ? 'You are fast already.' : id === 'luck' && (G().lk || 0) > now() + 5000 ? 'You are lucky already.' : null;
  async function use(id) {
    const m = WL.me; if (S.busy || !m || !inMine() || MN.busy || MN.out || WL.fading || CLB.on || LIFT.ride || !have(id)) return; const no = why(id); if (no) { wlSay(no); return; }
    S.busy = true; try { const r = await srvOp('campuse', {id}); (G().cg = G().cg || {})[id] = r && r.n != null ? r.n : Math.max(0, have(id) - 1); if (r && r.lk) G().lk = r.lk; } catch (e) { S.busy = false; wlSay(e.message, 'bad'); return; } S.busy = false; S.sig = '';
    if (!inMine()) return; if (id === 'stew' || id === 'heal') { sfx('gulp'); MN.hp = id === 'heal' ? max() : Math.min(max(), MN.hp + 1); mineHearts(); puff([255, 96, 110], [255, 214, 220]); headSay(m, iconImg(HEART[0], 3), {t: 1.4, cls: 'res'}); }
    else if (id === 'swift') { sfx('gulp'); S.swift = performance.now() + C.swiftMs; puff([110, 214, 255], [230, 250, 255]); }
    else if (id === 'luck') { sfx('gulp'); puff([120, 240, 150], [255, 226, 120]); }
    else if (id === 'rope') { S.open = false; puff([206, 170, 110], [240, 214, 160]); sfx('door'); DIG.on = null; setTimeout(() => { if (inMine()) wlDoor(CAMP); }, 260); }
    tell(); }
  const on3 = () => typeof on3m === 'function' && on3m();
  function puff(a, b) { const m = WL.me; if (!on3() || !m) return; for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283; P3.part(m.x + Math.cos(q) * 7, m.y + Math.sin(q) * 5, 2 + Math.random() * 10, {vx: Math.cos(q) * 10, vz: Math.sin(q) * 8, vy: 26 + Math.random() * 26, l: .7 + Math.random() * .5, s: 1 + i % 2, em: 1, c: i % 3 ? a : b}); } }
// a Swift Potion: m.quick is how many times faster you walk (index.html wlSpd)
  const quick = () => { const m = WL.me; if (m) m.quick = inMine() && S.swift > performance.now() ? 1.45 : 0; };

  /* ---------- the belt ---------- */
  const st = document.createElement('style'); st.textContent = `#beltBtn{position:absolute;right:32px;bottom:240px;width:64px;height:64px;z-index:8;display:none;align-items:center;justify-content:center;border:0;padding:0;background:none;touch-action:manipulation;pointer-events:auto;cursor:pointer}
#beltBtn::before{content:"";position:absolute;inset:0;background:var(--pb) 0 0/100% 100%;image-rendering:pixelated;opacity:.72}#beltBtn img,#beltRow img{position:relative;image-rendering:pixelated}#beltBtn.on{display:flex}#beltBtn:active,#beltRow button:active{transform:scale(.94)}
/* (24 Dec, his note: "looks messy") one small box with even slots, three to a row, over the button */
#phone #beltRow{position:absolute;right:20px;bottom:240px;z-index:9;display:none;grid-template-columns:repeat(var(--n,3),48px);gap:4px;pointer-events:auto;border:8px solid transparent;border-image:url(assets/ui/plate-steel.png) 18 fill/6px stretch;padding:2px 2px 4px;filter:drop-shadow(0 4px 0 #0007);image-rendering:pixelated}#phone #beltRow.on{display:grid}
#beltRow button,#beltRow span{position:relative;box-sizing:border-box;width:48px;height:48px;border:0;padding:0;margin:0;border-radius:0;background:#141a35;box-shadow:inset 0 0 0 2px #0b1030,inset 0 4px 0 #0b1030,inset 0 -4px 0 #2b3768;display:flex;align-items:center;justify-content:center}#beltRow button{cursor:pointer;touch-action:manipulation}#beltRow img{margin:-3px 0 0 -3px}
#beltRow b{position:absolute;right:5px;bottom:5px;font:16px/12px 'Pixelify Sans',sans-serif;color:#fff;text-shadow:2px 0 #0b1030,-2px 0 #0b1030,0 2px #0b1030,0 -2px #0b1030}#beltBtn i{position:absolute;left:14px;right:14px;bottom:3px;height:4px;background:#181425;display:none}#beltBtn i u{display:block;height:2px;margin:1px;background:#7dff9a}
#phone.land #beltBtn{right:calc(var(--abR,calc(22px + var(--sr))) + 90px);bottom:var(--abB,calc(var(--lb) + 14px))!important}#phone.land #beltRow{right:calc(var(--abR,calc(22px + var(--sr))) + 82px);bottom:calc(var(--abB,calc(var(--lb) + 14px)) + 72px)!important}`; document.head.append(st);
  const B = document.createElement('button'), R = document.createElement('div'); B.id = 'beltBtn'; B.title = 'Belt'; B.innerHTML = '<img alt="Belt"><i><u></u></i>'; R.id = 'beltRow'; $('#pickBtn').after(B, R);
  cv.addEventListener('pointerdown', () => { if (S.open) { S.open = false; } }, true);   // a tap on the picture puts it away
  const carry = () => [...(inMine() ? IT.filter(q => q.kind !== 'armour' && have(q.id)) : []), ...brews()], many = q => q.src ? q.n : have(q.id);
  B.addEventListener('click', e => { e.stopPropagation(); S.open = !S.open; S.sig = ''; sfx('click'); tick(); });
  R.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.b) { ORIEL.drink(b.dataset.id); S.open = false; } else use(b.dataset.id); });
  function tick() { quick();
    const fo = brewOk(), p = $(fo ? '#armBtn' : '#pickBtn'), L = carry(), show = !!p && p.classList.contains('on') && L.length > 0 && (fo || inMine()) && !MN.out; if (B.classList.contains('on') !== show) B.classList.toggle('on', show); if (!show) S.open = false; if (R.classList.contains('on') !== S.open) R.classList.toggle('on', S.open); if (!show) return;
    const at = !fo ? p : ['#pickBtn', '#punchBtn', '#armBtn'].map($).find(q => q && q.classList.contains('on') && parseFloat(q.style.bottom) > 0) || p;   /* (in the forest it hangs over the big button, whichever that is) */
    const pb = at.style.getPropertyValue('--pb'), bt = ((parseFloat(at.style.bottom) || 148) + 92) + 'px'; if (S.bt !== bt + pb) { S.bt = bt + pb; for (const q of [B, R]) { q.style.setProperty('--pb', pb); q.style.bottom = q === R ? parseFloat(bt) + 68 + 'px' : bt; } }
    const sig = L.map(q => q.id + many(q)).join() + Object.keys(ORE_IT).length + (IMG['mitem/' + L[0].id] ? 1 : 0); if (S.sig !== sig) { S.sig = sig; const src = id => { const q = L.find(v => v.id === id); return q && q.src || (/src="([^"]+)"/.exec(icon(id, 2)) || [])[1] || ''; }; { const q = L.find(v => v.id === 'heal') || L[0], e = B.querySelector('img'); e.src = src(q.id); e.style.width = e.style.height = q.src ? '32px' : ''; } R.innerHTML = L.map(q => `<button data-id="${q.id}"${q.src ? ' data-b="1"' : ''} title="${q.name}">${q.src ? `<img src="${q.src}" alt="" style="width:32px;height:32px">` : icon(q.id, 2)}<b>${many(q)}</b></button>`).join('') + '<span></span>'.repeat(L.length > 3 ? (3 - L.length % 3) % 3 : 0); R.style.setProperty('--n', Math.min(3, L.length)); }
    const lu = clamp(((G().lk || 0) - now()) / C.luckMs, 0, 1), sw = clamp((S.swift - performance.now()) / C.swiftMs, 0, 1), k = Math.max(lu, sw, window.ORIEL ? ORIEL.time() : 0), i = B.querySelector('i'); if (S.k !== Math.round(k * 34)) { S.k = Math.round(k * 34); i.style.display = k > 0 ? 'block' : 'none'; i.firstElementChild.style.width = Math.round(k * 34) + 'px'; } }
  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { const r = fr.call(this, dt, t); tick(); return r; }; }
  setInterval(() => { if (scene !== scenes.town) { B.classList.remove('on'); R.classList.remove('on'); S.open = false; } }, 400);

  /* ---------- THE DOORWAY on level 15: heavy timber, a canvas curtain, and the camp's light coming through the gap ---------- */
  const DW = 40, DH = 52, DD = 14, HRT = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  function cubes(put) { const n = (x, y, z) => { let h = (x * 374761 + y * 668265 + z * 1274126) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const WD = [0x4a2b22, 0x6b3f2c, 0x87533a, 0xa56c49], wood = (x, y, z, up) => { const g = n(up ? x >> 1 : 7, up ? y >> 3 : y >> 1, z >> 2), k = n(x, y, z); return WD[g > .7 ? 3 : g > .3 ? 2 : 1] - (k > .93 ? 0x101010 : 0); };
    const CL = [0x6e4a34, 0x93683f, 0xb98d57, 0xd9b27a];
    for (const [a, b] of [[0, 7], [33, 40]]) for (let y = 0; y < 44; y++) for (let x = a; x < b; x++) for (let z = 3; z < 11; z++) { const e = (x === a || x === b - 1) && (z === 3 || z === 10); if (e && n(x, y >> 2, z) > .4) continue; put(x, y, z, y < 3 ? 0x3a3f52 : x === a ? WD[1] : z === 10 && x === b - 2 ? WD[3] : wood(x, y, z, 1)); }   // the posts, in iron shoes
    for (let x = -0; x < 40; x++) for (let y = 42; y < 51; y++) for (let z = 2; z < 12; z++) { if ((y === 50 || y === 42) && (z === 2 || z === 11) && n(x >> 2, y, z) > .5) continue; put(x, y, z, y === 50 ? WD[3] : y === 42 ? WD[0] : wood(x, y, z)); }   // the beam
    for (const x of [3, 36]) for (const y of [45, 47]) put(x, y, 12, 0x9aa6bd); HRT.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X') put(17 + i, 49 - j, 12, j < 2 && i < 3 ? 0xff8a92 : 0xe23b4e); }));   // a red heart on it: safe in here
    for (let y = 0; y < 42; y++) { const gap = 2 + Math.round(5 * Math.pow(1 - y / 42, 1.5)); for (let x = 7; x < 33; x++) { const s = Math.abs(x - 19.5) - gap; if (s < 0) { put(x, y, 4, y < 14 ? 0xffb347 : y < 28 ? 0xff9a3a : 0xd9742c, 7); continue; } const f = Math.sin((x - 7) * 1.15 + Math.sin(y * .12) * .8), z = 6 + Math.round(f * 1.3); for (let q = 4; q <= z; q++) put(x, y, q, s < 1 ? 0xffd48a : y < 2 ? CL[0] : (y === 9 || y === 10) ? 0x9c3b3b : CL[f > .55 ? 3 : f > -.1 ? 2 : f > -.7 ? 1 : 0] - (n(x, y, 3) > .94 ? 0x0c0c0c : 0)); } }
    for (let y = 30; y < 38; y++) for (let x = 0; x < 5; x++) for (let z = 10; z < 14; z++) { const e = x === 0 || x === 4 || z === 13 && (x === 0 || x === 4); put(x + 1, y, z, y === 30 || y === 37 ? 0x2b2f40 : e ? 0x3a3f52 : 0xffe08a, y > 30 && y < 37 && !e ? 7 : 0); } for (let y = 38; y < 42; y++) put(3, y, 12, 0x2b2f40); }   // the lamp
  let made = null; function flat() { if (made) return made; const c = mk(DW / 2, DH / 2), x = c.getContext('2d'), Z = {}; cubes((a, b, z, k) => { if (a < 0 || (a | b) & 1) return; const i = a + ',' + b; if (Z[i] === undefined || z > Z[i]) { Z[i] = z; x.fillStyle = '#' + k.toString(16).padStart(6, '0'); x.fillRect(a >> 1, DH / 2 - 1 - (b >> 1), 1, 1); } }); return made = c; }
  function door(objs, t) { const D = MN.camp; if (!D || MN.den) return; const x = D[0] * CS + 8, y = (D[1] + 1) * CS + .5, s = t / 1000;
    if (on3()) { P3.model('mncamp', DW, DH, DD, (put, C2) => cubes((a, b, z, k, e) => put(a, b, z, C2(k, e || 0))), {pv: [DW / 2, 0, 4]}); P3.prop('mncamp', x, y, 0, {key: 'mncamp', hide: 1}); const f = .8 + .08 * Math.sin(s * 9) + .06 * Math.sin(s * 23); P3.light(x, y + 7, 18, 62, 0, f); P3.light(x - 8.5, y + 5, 34, 26, 0, f * .8); }
    else { const c = flat(); objs.push({img: c, w3k: 'mncamp', x: x - c.width / 2, y: y - c.height, base: y - 1}); } }
  const at = (x, y) => !!MN.camp && MN.camp[0] === x && MN.camp[1] === y, spot = () => [MN.camp[0] * CS + 8, (MN.camp[1] + 1) * CS + 11, 'front'];
  function go() { if (MN.busy || WL.fading || MN.out) return; DIG.on = null; wlDoor(CAMP); }
  function tap(m, x, y) { const D = MN.camp; if (!D || MN.den || typeof CAMP === 'undefined' || Math.abs(x - (D[0] * CS + 8)) > 11 || y < D[1] * CS - 14 || y > (D[1] + 1) * CS + 3) return false; DIG.on = null; wlGo(m, D[0] * CS + 8, (D[1] + 1) * CS + 7, go); return true; }
  return {ITEMS: IT, belt: () => carry().length > 0, have, buy, use, icon, on: f => subs.push(f), took: () => { S.sig = ''; tell(); }, max, door, at, spot, go, tap, S};
})();
