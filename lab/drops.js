/* ================= DROP (7 Dec 2026, his ask: "you cant drop anything in your backpack either. add a drop and a Destroy feature to free up inventory space") =================
   The Inventory's slot card (inv.js) has DROP and DESTROY with an amount. This file does the rest:
     DROP     window.dropDo({k, n} | {k: 'fish', f, n} | {k: 'fish', i, f}): the server takes it out of the backpack and keeps it on the ground where you
              stand, just in front of you (functions/inv.js invDrop: wallet.drop[id] = {k, n, f, wd, loc, x, y, t}). It is thrown out of your hands,
              lands with a little bounce and lies there with a shadow. Only YOU see your drops (they are on your own wallet), only in the world
              and the place you dropped them.
     PICK UP  walk away from it, then walk back over it: op invPick puts back as much as fits (the normal slot rules; a full backpack says
              "Backpack full" and it stays). It hops up to you with a "+N" over your head, like the logs in the South.
     10 MIN   a drop lasts 10 minutes (the server clears it after that); the last 30 seconds it blinks.
     DESTROY  window.destroyDo(same): gone for good (op invDestroy).
   Coins and crystals never drop: they have no slot.
   THE LAB (this computer, ?lab): the same thing against the lab's own copy (inv.js invLabSet), kept in localStorage m2lab_drops; Sea menu "Drops: clear". */
(() => {
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const DROP_MS = 10 * 60000, DROP_MAX = 24, BLINK = 30000;   // = functions/inv.js
  const D = {list: {}, arm: {}, busy: {}, anim: {}, fly: [], inFrame: false, dt: 0};
  let LABD = {}; try { LABD = JSON.parse(LABSTORE.getItem('m2lab_drops') || 'null') || {}; } catch (e) {}
  const labSave = () => { try { LABSTORE.setItem('m2lab_drops', JSON.stringify(LABD)); } catch (e) {} };
  const list = () => isLab() ? LABD : D.list;
  const now = () => Date.now() + ((typeof NET !== 'undefined' && NET.off) || 0);
  const world = () => String((typeof NET !== 'undefined' && (NET.world || NET.code)) || '').replace(/[^-\w]/g, '').slice(0, 40);
  { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); if (!isLab()) D.list = Object.assign({}, w && w.drop); }; }

  window.dropCan = () => typeof scene !== 'undefined' && typeof scenes !== 'undefined' && scene === scenes.town && typeof WL !== 'undefined' && !!WL.me && !WL.fading && !WL.me.seat && !WL.me.car;
  const okAt = (loc, x, y) => { try { if (loc >= 100) return hallOk(loc, x, y); if (loc >= 0) return canStand(x, y, true); return townOk(x, y); } catch (e) { return false; } };
  // just in front of you, on ground you can walk on (else at your feet)
  // (a big thing, like a big fish, goes far enough out that it lies clear of you)
  function spot(m, im) { const w = im ? im.width : 16, h = im ? im.height : 14, o = {front: [0, 7 + h], back: [0, -10], left: [-6 - (w >> 1) - 4, 2], right: [6 + (w >> 1) + 4, 2]}[m.dir] || [0, 7 + h];
    for (const k of [1, .6]) { const x = Math.round(m.x + o[0] * k), y = Math.round(m.y + o[1] * k); if (okAt(m.loc, x, y)) return [x, y]; }
    return [Math.round(m.x), Math.round(m.y)]; }

  /* ---------- the lab's stand-in for the server (the same rules as functions/inv.js) ---------- */
  const bad = m => { throw new Error(m); };
  const MATS = ['gold', 'stone', 'wood', 'iron'];
  function labTake(H, d) { const k = String(d.k || '');
    if (MATS.includes(k)) { const n = Math.floor(+d.n); if (!(n >= 1) || !Number.isFinite(n)) bad('Bad amount.'); if (n > (H[k] | 0)) bad('You do not have that many.'); H[k] -= n; return {k, n}; }
    if (k !== 'fish') bad('That cannot be dropped.');
    if (d.i != null) { const i = Math.floor(+d.i); if (!(i >= 0) || i >= H.bag.length || (d.f != null && (H.bag[i][0] | 0) !== (d.f | 0))) bad('That fish is gone.'); return {k, n: 1, f: H.bag.splice(i, 1)}; }
    const n = Math.floor(+d.n), mine = H.bag.map((b, i) => [b, i]).filter(([b]) => (b[0] | 0) === (d.f | 0)); if (!(n >= 1)) bad('Bad amount.'); if (n > mine.length) bad('You do not have that many.');
    const go = mine.sort((a, b) => ((a[0][2] | 0) - (b[0][2] | 0)) || (b[1] - a[1])).slice(0, n), idx = new Set(go.map(q => q[1])); H.bag = H.bag.filter((b, i) => !idx.has(i)); return {k, n, f: go.map(q => q[0])}; }
  function labOp(op, d) { for (const id of Object.keys(LABD)) if (!(LABD[id].t > Date.now() - DROP_MS)) delete LABD[id];
    const H = invHave(); H.bag = H.bag.map(b => [...b]);
    if (op === 'invDrop') { if (Object.keys(LABD).length >= DROP_MAX) bad('Too much on the ground already. Pick some up first.'); const it = labTake(H, d), id = 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const q = {k: it.k, n: it.n, wd: d.wd, loc: d.loc, x: d.x, y: d.y, t: Date.now()}; if (it.f) q.f = it.f; LABD[id] = q; invLabSet(H); labSave(); return {id, drop: q}; }
    if (op === 'invDestroy') { const it = labTake(H, d); invLabSet(H); return {k: it.k, n: it.n}; }
    if (op === 'invPick') { const q = LABD[d.id]; if (!q) bad('It is gone.'); let got = 0;
      if (MATS.includes(q.k)) { got = Math.min(q.n, invRoom(q.k)); if (got < 1) bad('Backpack full.'); H[q.k] += got; q.n -= got; }
      else { const add = []; while (got < q.f.length && invFits({fish: [...add, q.f[got][0]]})) { add.push(q.f[got][0]); H.bag.push(q.f[got]); got++; } if (got < 1) bad('Backpack full.'); q.f = q.f.slice(got); q.n = q.f.length; }
      if (!(q.n > 0)) delete LABD[d.id]; invLabSet(H); labSave(); return {id: d.id, k: q.k, got, left: Math.max(0, q.n)}; } }
  const call = (op, d) => isLab() ? new Promise((ok, no) => setTimeout(() => { try { ok(labOp(op, d)); } catch (e) { no(e); } }, 120)) : srv(op, d);

  /* ---------- drop, destroy ---------- */
  window.dropDo = async d => { if (!dropCan()) throw new Error('You can only drop things out in the world.');
    const m = WL.me, [x, y] = spot(m, sprite(d.k === 'fish' ? {k: 'fish', f: [[d.i != null ? (invHave().bag[d.i] || [d.f])[0] : d.f]]} : d)), r = await call('invDrop', Object.assign({}, d, {wd: world(), loc: m.loc, x, y}));
    if (r && r.id && r.drop) { list()[r.id] = r.drop; D.arm[r.id] = false; D.anim[r.id] = {t: 0, fx: m.x, fy: m.y - 12}; }
    sfx('click'); if (window.invRepaint) invRepaint(); return r; };
  window.destroyDo = async d => { const r = await call('invDestroy', d); if (window.invRepaint) invRepaint(); return r; };

  /* ---------- the pictures: the backpack's own item art, at the world's 1x ---------- */
  const SPR = {};
  const BLANK = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; })();
  function trim(src, sx, sy, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(src, sx, sy, w, h, 0, 0, w, h);
    const p = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 8) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 < 0) return null; const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return o; }
  function sprite(q) {
    if (q.k === 'fish') { const f = (q.f && q.f[0] && q.f[0][0]) | 0, key = 'f' + f; if (SPR[key]) return SPR[key]; const sh = typeof IMG !== 'undefined' && IMG['fish/sheet']; if (!sh || !sh.width) return null; return SPR[key] = trim(sh, f * 48, 0, 48, 32); }
    if (q.k === 'gold') { if (SPR.gold) return SPR.gold; if (typeof GOLD_ICON === 'undefined') return null; const w = GOLD_ICON.width, h = GOLD_ICON.height, c = document.createElement('canvas'); c.width = w * 2 - 1; c.height = h * 2 - 2;
      const x = c.getContext('2d'); x.drawImage(GOLD_ICON, w >> 1, 0); x.drawImage(GOLD_ICON, 0, h - 2); x.drawImage(GOLD_ICON, w - 1, h - 2); return SPR.gold = c; }   // three chunks, like the backpack's slot
    const c = window.itemArt && itemArt(q.k); return c && c._ok ? c : null; }
  const icon = q => q.k === 'fish' ? '' : q.k === 'gold' ? (SPR.gold ? `<img src="${SPR.gold.toDataURL()}" alt="" style="width:${SPR.gold.width * 2}px;height:${SPR.gold.height * 2}px;image-rendering:pixelated;vertical-align:-6px">` : '') : window.matIcon ? matIcon(q.k) : '';

  /* ---------- on the ground ---------- */
  const SH = 'rgba(1,3,46,.32)';
  const in3 = () => !!(window.W3D && W3D.on);   // the 3D world wants to know where a thing stands and how big it is (w3b: w3quest.js)
  function dropObj(id, q, im, N, t) { const A = D.anim[id]; let z = 0, x = q.x, y = q.y;
    if (A) { A.t += D.dt; const k = Math.min(1, A.t / .32);   // thrown out of your hands in an arc, then one small bounce
      if (A.t < .32) { x = A.fx + (q.x - A.fx) * k; y = A.fy + (q.y - A.fy) * k; z = Math.round(Math.sin(Math.PI * k) * 8); }
      else if (A.t < .46) { if (!A.thud) { A.thud = 1; sfx('idrop'); } z = Math.round(Math.sin(Math.PI * (A.t - .32) / .14) * 3); }
      else delete D.anim[id]; }
    const left = DROP_MS - (N - q.t), hide = left < BLINK && Math.floor(left / 220) % 2 === 0;
    const w = im.width, h = im.height, two = q.n > 1;
    return {x: 0, y: 0, img: BLANK, base: y, w3b: [x - (w >> 1) - 6, y - h - 14, w + 12, h + 18], after() { if (hide) return; const X0 = X(x) - (w >> 1), Y0 = Y(y) - h + 1 - z;
      // the shadow: a flat little oval under it, smaller while it is in the air
      const sw = Math.max(3, Math.round(w * (z > 3 ? .3 : .42))); lx.fillStyle = SH; lx.fillRect(X(x) - sw, Y(y), sw * 2, 1); lx.fillRect(X(x) - sw + 1, Y(y) + 1, sw * 2 - 2, 1);
      if (two) lx.drawImage(im, X0 - 3, Y0 - 1);   // more than one: a second one behind it
      lx.drawImage(im, X0, Y0);
      const gp = (t + q.t % 997) % 2600; if (gp < 160 && !z) { lx.fillStyle = '#fff'; const gx = X0 + w - 3, gy = Y0 + 1; lx.fillRect(gx, gy, 1, 1); if (gp < 90) { lx.fillRect(gx - 1, gy, 3, 1); lx.fillRect(gx, gy - 1, 1, 3); } } }}; }   // a glint now and then
  function flyObj(f, m) { if (in3()) { const k = Math.min(1, f.t / .2), x = f.x + (m.x - f.x) * k, y = f.y + (m.y + 1 - f.y) * k, up = 15 * k + Math.sin(Math.PI * k) * 6;
      return {x: 0, y: 0, img: BLANK, base: y, glow: true, w3b: [x - 16, y - 50, 32, 54], after() { lx.drawImage(f.im, X(x) - (f.im.width >> 1), Math.round(Y(y) - up) - f.im.height + 1); }}; }
    return {x: 0, y: 0, img: BLANK, base: 1e6, after() { const k = Math.min(1, f.t / .2), x = f.x + (m.x - f.x) * k, y = f.y + (m.y - 14 - f.y) * k - Math.sin(Math.PI * k) * 6;
      lx.drawImage(f.im, X(x) - (f.im.width >> 1), Y(y) - f.im.height + 1); }}; }   // a picked-up drop hops to you
  function here(m) { const L = list(), N = now(), wd = world(), out = [];
    for (const id of Object.keys(L)) { const q = L[id]; if (!q || q.loc !== m.loc || (q.wd || '') !== wd || !(N - q.t < DROP_MS) || D.busy[id]) continue; out.push([id, q]); }
    return out; }
  function objs(m, t) { const out = [], N = now();
    for (const [id, q] of here(m)) { const im = sprite(q); if (im) out.push(dropObj(id, q, im, N, t)); }
    for (let i = D.fly.length - 1; i >= 0; i--) { const f = D.fly[i]; f.t += D.dt; if (f.t > .2) { D.fly.splice(i, 1); continue; } out.push(flyObj(f, m)); }
    return out; }

  /* ---------- walking over one picks it up ---------- */
  function pick(id, q, m) { D.busy[id] = true; const im = sprite(q), fk = (q.f && q.f[0] && q.f[0][0]) | 0, ico = icon(q); if (im) D.fly.push({im, x: q.x, y: q.y, t: 0});
    call('invPick', {id}).then(r => { const L = list(); delete D.busy[id];
      if (r.left > 0) { const k = L[id]; if (k) { k.n = r.left; if (k.f) k.f = k.f.slice(r.got | 0); } D.arm[id] = false; } else { delete L[id]; delete D.arm[id]; }
      sfx('coin'); if (typeof headSay === 'function') headSay(WL.me, q.k === 'fish' ? `<b>+${r.got}</b> ${esc((typeof FISHES !== 'undefined' && FISHES[fk] || {}).name || 'fish')}` : `${ico} <b>+${r.got}</b>`, {t: 2, cls: 'res'});
      if (r.left > 0 && window.invFull) invFull();   // only part of it fitted: the rest stays
      if (window.invRepaint) invRepaint(); },
      e => { delete D.busy[id]; D.arm[id] = false; const msg = (e && e.message) || '';
        if (/Backpack full/.test(msg)) { if (window.invFull) invFull(); } else if (/gone/.test(msg)) delete list()[id]; else wlSay(msg || 'No connection. Try again.', 'bad'); }); }
  function tick(m) { if (!m || m.ko || WL.fading || document.querySelector('#phone .modal.on')) return;
    for (const [id, q] of here(m)) { const dx = Math.abs(m.x - q.x), dy = Math.abs(m.y - q.y);
      if (dx > 14 || dy > 10) { D.arm[id] = true; continue; }   // you have to step away from it before walking over it picks it up
      if (D.arm[id] && dx < 7 && dy < 5 && !D.anim[id]) pick(id, q, m); } }

  { const fr = scenes.town.frame; scenes.town.frame = function (dt, t) { D.dt = Math.min(.1, dt || 0); D.inFrame = true; try { try { tick(WL.me); } catch (e) { console.error(e); } return fr.apply(this, arguments); } finally { D.inFrame = false; } }; }
  { const ds = drawScene; drawScene = function (people, occ, img, ob) {
      if (D.inFrame && typeof WL !== 'undefined' && WL.me && people && people.some(p => p && p.e === WL.me)) { const ex = objs(WL.me, performance.now()); if (ex.length) ob = (ob || []).concat(ex); }
      return ds.call(this, people, occ, img, ob); }; }
  SFX.idrop = () => { tone(300, .06, {type: 'triangle', vol: .14, to: 140}); hiss(.05, {vol: .06, lp: 1400}); };

  /* ---------- THE LAB ---------- */
  window.dropsLab = k => { if (!isLab()) return; if (k === 'clear') { LABD = {}; labSave(); } };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const gl = document.querySelector('#seaLabModal .slg'); if (!gl) return false;
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Drops: clear'; b.onclick = () => { dropsLab('clear'); toast('Drops cleared'); }; gl.appendChild(b); return true; };
    if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 1000); setTimeout(() => clearInterval(t), 60000); } }
})();
