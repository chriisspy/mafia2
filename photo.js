/* ================= PHOTOS ON THE WALL (1 Jan 2027) =================
   Chris: "add a feature where people can put a custom photo on their wall and it can be viewed like how you view notes from quests. they can put it anywhere on their walls in the cabins or the parkville house",
   "it can be either a canvas or a picture frame".
   "make it so you can choose a size before selecting a photo and you see the ghost of the canvas, frame, poster, etc in the room to see which one you want"
   A photo is its shape (s square, w wide, t tall), three SMALL ones of a few dots for the wall (small, medium, large), and the REAL one for when somebody looks at it. How it hangs is said where it hangs.
   The phone cuts both out of the file you pick and sends only those (functions/photo.js): nothing of the file itself is sent, so not where or when it was taken.
   Its name everywhere is '#owner:id:sf2': the shape, then f wooden frame g gold frame c canvas p poster, then the size 1 to 3. '#0:blank:sf2' is the one with no photo in it yet (the ghost). In a cabin it is a decoration (decor.js asks PHOTO.need), in Parkville a block model of its own (island/photos.js, which comes here through PARKBUS.photo).
     PHOTO.bar({...})    the panel under the ghost: which kind, shape and size, then the photo. null takes it away
     PHOTO.open(pick, k) the window: your photos, a new one (cut for k), delete. pick(name) when you choose one
     PHOTO.small(name)   the picture for the wall, frame and all, or null while it is fetched (then PHOTO.on tells)     PHOTO.view(name)   held up to the screen, like a quest's note */
window.PHOTO = (() => {
  const MAX = 20, lab = typeof LABLOCAL !== 'undefined' && LABLOCAL, P = {}, $i = id => document.getElementById(id);
  /* how many dots the picture is, by shape and size. A frame goes round it (2), a poster has a paper edge (1), a canvas is all picture. In Parkville a block is 16 of them */
  const DIM = {s: [[12, 12], [24, 24], [40, 40]], w: [[18, 12], [27, 18], [42, 28]], t: [[12, 18], [18, 27], [28, 42]]}, ASP = {s: 1, w: 1.5, t: 2 / 3}, EDGE = {f: 2, g: 2, c: 0, p: 1}, RE = /^#(\w+):([-\w]+):([swt][fgcp][123])$/;
  const me = () => lab ? 'labme' : (typeof WALLET !== 'undefined' && WALLET.uid) || (typeof NET !== 'undefined' && NET.uid) || '', split = n => { const m = RE.exec(n || ''); return m && {u: m[1], id: m[2], k: m[3]}; };
  const mine = () => (typeof WALLET !== 'undefined' && WALLET.raw && WALLET.raw.ph) || {}, size = k => { const [w, h] = DIM[k[0]][k[2] - 1], e = EDGE[k[1]] * 2; return [w + e, h + e]; };
  /* is this one of yours that is still there? */
  P.have = n => { const q = split(n); return !!q && q.u === me() && mine()[q.id] === q.k[0]; };
  /* how it hung last time, to begin with */
  P.last = k => { if (k) try { localStorage.setItem('m2_phk', k); } catch (e) {} let v = 'wf2'; try { v = localStorage.getItem('m2_phk') || v; } catch (e) {} return /^[swt][fgcp][123]$/.test(v) ? v : 'wf2'; };
  const list = () => Object.entries(mine()).filter(([, k]) => DIM[k]).sort((a, b) => a[0] < b[0] ? 1 : -1).map(([id, k]) => '#' + me() + ':' + id + ':' + k + P.last().slice(1));

  /* ---------- the small ones ---------- */
  const T = new Map(), on = []; let want = [], wantT = 0;   // T: 'u:id' -> {im} | {wait} | {bad: when}
  const tell = n => { try { if (P.park) P.park.here(n); } catch (e) {} for (const f of on) try { f(n); } catch (e) { console.warn('photo', e); } };
  const WOOD = {f: ['#4a2812', '#b86f3d', '#e5ae58', '#733e39'], g: ['#8a5a14', '#eeb43a', '#ffe48a', '#7a4a12']}, pin = (k, w, h, x, y) => { const n = k[2] > 2 ? 2 : 1; return y >= 1 && y < 1 + n && (x >= 1 && x < 1 + n || x < w - 1 && x >= w - 1 - n); };
  function dress(im, k) { const [w, h] = size(k), c = mk(w, h), x = c.getContext('2d'), e = EDGE[k[1]], C = WOOD[k[1]]; x.imageSmoothingEnabled = false;
    if (C) { x.fillStyle = C[0]; x.fillRect(0, 0, w, h); x.fillStyle = C[1]; x.fillRect(0, 0, w - 1, h - 1); x.fillStyle = C[2]; x.fillRect(0, 0, w - 1, 1); x.fillRect(0, 0, 1, h - 1); x.fillStyle = C[3]; x.fillRect(1, 1, w - 2, h - 2); } else if (e) { x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, w, h); }
    x.drawImage(im, e, e, w - e * 2, h - e * 2); if (k[1] === 'p') { x.fillStyle = '#e43b44'; for (let i = 0; i < w; i++) for (let j = 1; j < 3; j++) if (pin(k, w, h, i, j)) x.fillRect(i, j, 1, 1); } return c; }
  /* how many cubes it stands out from the wall at a dot of it */
  P.deep = (k, w, h, x, y) => { const e = Math.min(x, w - 1 - x, y, h - 1 - y); return k[1] === 'c' ? 3 : k[1] === 'p' ? pin(k, w, h, x, y) ? 2 : 1 : e < 1 ? 3 : e < 2 ? 2 : 1; };
  /* no photo in it yet: hills */
  const HILL = (() => { const R = ['aaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaayyaaa', 'aaawwaaaaaaayyyyaa', 'aawwwwaaaaaayyyyaa', 'aaaaaaaaaaaaayyaaa', 'aaaaaagaaaaaaaaaaa', 'aaaaagggaaaaaagaaa', 'aaaagggggaaaagggaa', 'aaagggggggdagggggg', 'aagggggggdddgggggg', 'aggggggggddddggggg', 'gggggggddddddddggg'], K = {a: '#8ad4f4', y: '#ffd45e', w: '#ffffff', g: '#3fa35a', d: '#2b7a48'}, c = mk(18, 12), x = c.getContext('2d'); R.forEach((r, j) => [...r].forEach((q, i) => { x.fillStyle = K[q]; x.fillRect(i, j, 1, 1); })); return c; })(), BL = {};
  const blank = k => { const d = k[0] + k[2]; if (!BL[d]) { const [w, h] = DIM[k[0]][k[2] - 1], c = BL[d] = mk(w, h), x = c.getContext('2d'), z = Math.max(w / 18, h / 12); x.imageSmoothingEnabled = false; x.drawImage(HILL, Math.round((w - 18 * z) * .6), h - 12 * z, 18 * z, 12 * z); } return dress(BL[d], k); }, BK = {};
  const ask = async () => { const L = want.splice(0, 40); wantT = want.length ? setTimeout(ask, 60) : 0; try { const r = await srv('photoSee', {wid: (typeof NET !== 'undefined' && NET.world) || '', l: L.map(q => [q.u, q.id])}), t = (r && r.t) || {};
      for (const q of L) { const key = q.u + ':' + q.id, s = t[key]; if (!s) { T.set(key, {bad: performance.now()}); continue; } take(q, s); } } catch (e) { for (const q of L) T.set(q.u + ':' + q.id, {bad: performance.now()}); } };
  function take(q, s) { const key = q.u + ':' + q.id; if (!Array.isArray(s)) s = [s, s, s]; return Promise.all(s.map(v => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = v; }))).then(im => { T.set(key, {im, by: {}}); tell(key); }, () => T.set(key, {bad: performance.now()})); }
  P.small = n => { const q = split(n); if (!q) return null; if (q.u === '0') return BK[q.k] || (BK[q.k] = blank(q.k)); const key = q.u + ':' + q.id, r = T.get(key); if (r && r.im) return r.by[q.k] || (r.by[q.k] = dress(r.im[q.k[2] - 1], q.k)); if (q.u === me() && !P.have(n) && (lab || WALLET.ok)) return null; if (r && (r.wait || performance.now() - r.bad < 20000)) return null;
    T.set(key, {wait: 1}); want.push(q); if (!wantT) wantT = setTimeout(ask, 60); return null; };
  P.on = on; P.size = size; P.split = split; P.list = list; P.me = me;
  /* for decor.js: known as a thing on a wall at once, its picture as soon as it is here */
  P.need = n => { const q = split(n); if (!q) return; if (!DECOR.by[n]) DECOR.by[n] = {id: n, name: 'Photo', price: 0, wall: 1, photo: 1, mine: q.u === me()}; if (!IMG['decor/' + n]) { const c = P.small(n); if (c) { IMG['decor/' + n] = c; DECOR.by[n].thumb = c.toDataURL(); } } };

  /* ---------- held up to the screen ---------- */
  const BIG = new Map(), box = typeof caches !== 'undefined' && lab ? () => caches.open('m2lab_photos') : null;   // the lab has no server to keep the real ones: this phone does
  async function big(q) { const key = q.u + ':' + q.id; if (BIG.has(key)) return BIG.get(key); let s = null; if (box) try { const r = await (await box()).match('/m2photo/' + q.id); if (r) s = await r.text(); } catch (e) {}
    if (!s) s = (await srv('photoBig', {wid: (typeof NET !== 'undefined' && NET.world) || '', u: q.u, id: q.id})).b; BIG.set(key, s); if (BIG.size > 12) BIG.delete(BIG.keys().next().value); return s; }
  let up = null;
  P.view = n => { const q = split(n); if (!q || up || q.u === '0') return; const a = ASP[q.k[0]], st = q.k[1], fr = st === 'f' || st === 'g', W = innerWidth, H = innerHeight, pad = fr ? 18 : st === 'p' ? 8 : 0, w = Math.floor(Math.min(W * .92 - pad * 2, (H * .82 - pad * 2) * a)), h = Math.round(w / a);
    const o = up = document.createElement('div'); o.id = 'phView'; o.innerHTML = `<div class="${fr ? 'fr' + (st === 'g' ? ' gd' : '') : st === 'p' ? 'po' : 'cv'}"><canvas></canvas><img alt=""></div>`; const d = o.firstChild, c = d.firstChild, im = d.lastChild; for (const e of [c, im]) { e.style.width = w + 'px'; e.style.height = h + 'px'; }
    const r = T.get(q.u + ':' + q.id); if (r && r.im) { const t = r.im[2]; c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(t, 0, 0); }   // the dots until the real one is in
    document.body.append(o); try { sfx('pq_note'); } catch (e) {} const t0 = performance.now(), shut = () => { o.remove(); up = null; };
    big(q).then(s => { im.onload = () => im.classList.add('in'); im.src = s; }, () => {});
    o.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 < 350) return; shut(); try { sfx('close'); } catch (x) {} }); };
  P.up = () => !!up;

  /* ---------- the window ---------- */
  const M = document.createElement('div'); M.id = 'photoModal'; M.className = 'modal big panel';
  M.innerHTML = `<div class="mhead"><b>PHOTOS</b><span style="flex:1"></span><button class="btn" id="phX">${ic('cross', 2, 'solo')}</button></div>
  <div id="phHome"><div id="phGrid"></div><button class="btn red wide" id="phNew">Add a photo</button></div>
  <div id="phEdit"><div id="phStage"><canvas id="phCv"></canvas></div><input type="range" id="phZ" min="0" max="100" value="0" aria-label="Zoom">
   <div class="phRow"><button class="btn" id="phBack">Back</button><button class="btn red" id="phSave">Save</button></div></div>
  <div class="small bad" id="phMsg"></div><input type="file" id="phFile" accept="image/*" hidden>`;
  $i('phone').append(M);
  document.head.insertAdjacentHTML('beforeend', `<style>
#phView{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(6,8,24,.78);touch-action:none}#phView>div{position:relative;animation:phIn .18s steps(4)}#phView canvas{display:block;image-rendering:pixelated}
#phView img{position:absolute;opacity:0;transition:opacity .2s}#phView img.in{opacity:1}#phView .cv img{left:0;top:0}#phView .cv{box-shadow:6px 6px 0 #0007}#phView .fr{padding:18px;background:#b86f3d;box-shadow:inset 3px 3px 0 #e5ae58,inset -3px -3px 0 #733e39,0 0 0 3px #181425,8px 8px 0 3px #0007}#phView .fr::before{content:"";position:absolute;inset:12px;border:3px solid #733e39;border-right-color:#e5ae58;border-bottom-color:#e5ae58;box-shadow:0 0 0 0 #0000;pointer-events:none}#phView .fr img{left:18px;top:18px}#phView .gd{background:#eeb43a;box-shadow:inset 3px 3px 0 #ffe48a,inset -3px -3px 0 #a86a14,0 0 0 3px #181425,8px 8px 0 3px #0007}#phView .gd::before{border-color:#8a5a14;border-right-color:#ffe48a;border-bottom-color:#ffe48a}#phView .po{padding:8px;background:#f4ecd8;box-shadow:6px 6px 0 #0007}#phView .po img{left:8px;top:8px}#phView .po::before,#phView .po::after{content:"";position:absolute;top:5px;width:12px;height:12px;background:#e43b44;box-shadow:inset 3px 3px 0 #ff8f8a,inset -3px -3px 0 #a3212b,2px 3px 0 #0005;z-index:1}#phView .po::before{left:5px}#phView .po::after{right:5px}
@keyframes phIn{from{transform:scale(.86)}to{transform:none}}
#phone#phone#phone #photoModal{z-index:40;height:auto;min-height:0;bottom:auto}#phone#phone.land #photoModal{max-height:calc(100% - 20px);overflow-y:auto}#photoModal .mhead{display:flex;align-items:center;margin:0 0 10px}
#phGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}#phGrid:empty{display:none}.phT{position:relative;aspect-ratio:1;background:#1b1532;border:3px solid #0f0b1e;border-radius:5px;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden}.phT img{image-rendering:pixelated}
.phT .phB{position:absolute;right:0;top:0;width:30px;height:30px;display:flex;align-items:center;justify-content:center;background:#0f0b1ecc;border-radius:0 0 0 5px}.phT .phB .ic,.phT .phB img{width:16px;height:16px}.phT.sure .phB{inset:0;width:auto;height:auto;border-radius:0;background:#b3261eee;color:#fff;font:700 15px "Pixelify Sans"}
#phEdit{display:none}#photoModal.ed #phEdit{display:block}#photoModal.ed #phHome{display:none}
#phStage{height:min(46vh,330px);display:flex;align-items:center;justify-content:center;background:#0f0b1e;border-radius:5px;touch-action:none;cursor:grab}#phCv{display:block}#phone.land #phStage{height:calc(100vh - 270px);min-height:112px}
#phZ{-webkit-appearance:none;appearance:none;width:100%;height:36px;margin:6px 0 2px;background:none;border-radius:0;outline:0}#phZ::-webkit-slider-runnable-track{height:12px;background:#0f0b1e;border:3px solid #3a437f;border-radius:0}#phZ::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:28px;margin-top:-11px;background:#ffd45e;border:3px solid #181425;border-radius:0;box-shadow:inset 0 -5px 0 #e0a52e,inset 0 3px 0 #ffeba6}#phZ::-moz-range-track{height:6px;background:#0f0b1e;border:3px solid #3a437f}#phZ::-moz-range-thumb{width:16px;height:22px;background:#ffd45e;border:3px solid #181425;border-radius:0}.phRow{display:flex;gap:8px;margin-top:8px}.phRow .btn{flex:1;height:42px;padding:0 6px 4px;font-size:16px;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0}.phRow .btn i{display:block;border:2px solid currentColor}
#phMsg{margin-top:8px;color:#ff9a8f;text-align:center}#phMsg:empty{display:none}</style>`);
  const msg = s => { $i('phMsg').textContent = s || ''; }; let pick = null;
  const close = () => { M.classList.remove('on', 'ed'); E.im = null; pick = null; msg(''); };
  function grid() { const L = list().sort((a, b) => (split(b).k[0] === E.k0[0]) - (split(a).k[0] === E.k0[0])).map(n => n.slice(0, -2) + 'f2'); $i('phGrid').innerHTML = L.map(n => { const c = P.small(n), k = split(n).k, z = size(k); return `<div class="phT" role="button" data-n="${n}">${c ? `<img src="${c.toDataURL()}" style="width:${z[0] * 1.5}px;height:${z[1] * 1.5}px" alt="Photo">` : ''}<span class="phB" role="button" aria-label="Delete">${ic('bin', 2, 'solo')}</span></div>`; }).join(''); $i('phNew').disabled = L.length >= MAX; if (L.length >= MAX) msg('You have ' + MAX + ' photos. Delete one to add another.'); }
  on.push(() => { if (M.classList.contains('on') && !M.classList.contains('ed')) grid(); });
  P.open = (f, k) => { E.k0 = k || P.last(); document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); pick = f || null; msg(''); M.classList.remove('ed'); M.classList.add('on'); grid(); if (!list().length) $i('phNew').click(); try { sfx('click'); } catch (e) {} };
  $i('phX').onclick = () => { try { sfx('close'); } catch (e) {} close(); };
  const choose = n => { const f = pick; close(); if (f) f(n); };
  $i('phGrid').onclick = async e => { const t = e.target.closest('.phT'); if (!t) return; const n = t.dataset.n;
    if (!e.target.closest('.phB')) { try { sfx('click'); } catch (x) {} return choose(n); }
    if (!t.classList.contains('sure')) { t.classList.add('sure'); t.querySelector('.phB').textContent = 'Delete?'; setTimeout(() => { if (t.isConnected) grid(); }, 3000); return; }
    const done = btnBusy(t); try { const q = split(n); await srv('photoDel', {id: q.id}); drop(q); T.delete(q.u + ':' + q.id); BIG.delete(q.u + ':' + q.id); if (box) (await box()).delete('/m2photo/' + q.id); sfx('close'); for (const f of P.gone) f(n); try { if (P.park) P.park.gone(n); } catch (e) {} } catch (x) { msg(x.message); } done(); grid(); };
  P.gone = [];
  const drop = q => { if (WALLET.raw && WALLET.raw.ph) { WALLET.raw.ph = {...WALLET.raw.ph}; delete WALLET.raw.ph[q.id]; } };

  /* ---------- a new one: move it, zoom, its shape, a frame or not ---------- */
  const E = {k0: 'wf2', im: null, w: 0, h: 0, z: 1, x: .5, y: .5, s: 's', f: 'f'};
  $i('phNew').onclick = () => { msg(''); $i('phFile').value = ''; $i('phFile').click(); };
  $i('phFile').onchange = () => { const f = $i('phFile').files[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image(), done = btnBusy($i('phNew'));
    im.onload = () => { /* never more than it needs: a phone's photo is huge */ const k = Math.min(1, 2200 / Math.max(im.naturalWidth, im.naturalHeight)), c = mk(Math.max(1, Math.round(im.naturalWidth * k)), Math.max(1, Math.round(im.naturalHeight * k))), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); done();
      Object.assign(E, {im: c, w: c.width, h: c.height, z: 1, x: .5, y: .5, s: E.k0[0], f: E.k0[1]}); $i('phZ').value = 0; M.classList.add('ed'); draw(); };
    im.onerror = () => { URL.revokeObjectURL(url); done(); msg("That file didn't open. Try another photo."); }; im.src = url; };
  /* the piece of the photo that will hang: x, y, width, height in its own dots */
  const part = () => { const a = ASP[E.s], w = Math.min(E.w, E.h * a) / E.z, h = w / a; E.x = clamp(E.x, w / 2 / E.w, 1 - w / 2 / E.w); E.y = clamp(E.y, h / 2 / E.h, 1 - h / 2 / E.h); return [E.x * E.w - w / 2, E.y * E.h - h / 2, w, h]; };
  function draw() { if (!E.im) return; const st = $i('phStage'), c = $i('phCv'), a = ASP[E.s], fr = {f: 14, g: 14, p: 6}[E.f] || 0, W = st.clientWidth - 24 - fr * 2, H = st.clientHeight - 24 - fr * 2, w = Math.round(Math.min(W, H * a)), h = Math.round(w / a), k = Math.min(3, devicePixelRatio || 1), p = part();
    c.width = (w + fr * 2) * k; c.height = (h + fr * 2) * k; c.style.width = w + fr * 2 + 'px'; c.style.height = h + fr * 2 + 'px'; const x = c.getContext('2d'); x.scale(k, k); E.k = p[2] / w;
    if (E.f === 'p') { x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, w + fr * 2, h + fr * 2); } else if (fr) { const C = E.f === 'g' ? ['#8a5a14', '#ffe48a', '#eeb43a', '#7a4a12'] : ['#733e39', '#e5ae58', '#b86f3d', '#733e39'], Z = w + fr * 2, V = h + fr * 2; x.fillStyle = C[0]; x.fillRect(0, 0, Z, V); x.fillStyle = C[1]; x.fillRect(0, 0, Z - 3, V - 3); x.fillStyle = C[2]; x.fillRect(3, 3, Z - 6, V - 6); x.fillStyle = C[3]; x.fillRect(fr - 3, fr - 3, w + 6, h + 6); }
    x.imageSmoothingQuality = 'high'; x.drawImage(E.im, ...p, fr, fr, w, h);
  }
  const ZM = 4, zoom = z => { E.z = clamp(z, 1, ZM); $i('phZ').value = Math.log(E.z) / Math.log(ZM) * 100; draw(); }; $i('phZ').oninput = () => { E.z = Math.pow(ZM, $i('phZ').value / 100); draw(); };
  $i('phBack').onclick = () => { sfx('click'); E.im = null; M.classList.remove('ed'); grid(); };
  { const st = $i('phStage'), F = new Map(); let d0 = 0; const gap = () => { const [a, b] = [...F.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
    st.addEventListener('pointerdown', e => { e.preventDefault(); try { st.setPointerCapture(e.pointerId); } catch (x) {} F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size === 2) d0 = gap() / E.z; });
    st.addEventListener('pointermove', e => { const p = F.get(e.pointerId); if (!p || !E.im) return; const dx = (e.clientX - p[0]) / F.size, dy = (e.clientY - p[1]) / F.size; F.set(e.pointerId, [e.clientX, e.clientY]); E.x -= dx * E.k / E.w; E.y -= dy * E.k / E.h; if (F.size === 2) zoom(gap() / d0); else draw(); });
    for (const t of ['pointerup', 'pointercancel']) st.addEventListener(t, e => F.delete(e.pointerId)); st.addEventListener('wheel', e => { e.preventDefault(); zoom(E.z * Math.exp(-e.deltaY * .0015)); }, {passive: false}); }

  /* THE SMALL ONE: every dot is the middle colour of its piece of the photo, a little clearer and stronger than it was, in a handful of colours (NC) */
  function dots(src, p, w, h, NC) { const N = 8, c = mk(w * N, h * N), x = c.getContext('2d', {willReadFrequently: true}); x.imageSmoothingQuality = 'high'; x.drawImage(src, ...p, 0, 0, w * N, h * N); const d = x.getImageData(0, 0, w * N, h * N).data, A = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0; for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const o = ((j * N + v) * w * N + i * N + u) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; } A.push([r / 64, g / 64, b / 64]); }
    const lum = q => q[0] * .3 + q[1] * .59 + q[2] * .11, S = A.map(lum).sort((a, b) => a - b), lo = S[S.length * .03 | 0], hi = S[S.length * .97 | 0], gain = clamp(225 / Math.max(40, hi - lo), 1, 1.35), mid = (lo + hi) / 2;
    const B = A.map((q, n) => { const i = n % w, j = n / w | 0, L = lum(q); let s = 0, m = 0; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (i + a >= 0 && i + a < w && j + b >= 0 && j + b < h) { s += lum(A[(j + b) * w + i + a]); m++; } const sh = (L - s / m) * .45; return q.map(v => clamp((L + (v - L) * 1.15 - mid) * gain + mid + sh, 0, 255)); });
    /* few colours: split the box that is widest, that many times, then let each colour settle in the middle of its own */
    let X = [B.slice()]; while (X.length < NC) { let bi = -1, bs = 0, bc = 0; X.forEach((q, n) => { if (q.length < 2) return; for (let k = 0; k < 3; k++) { let a = 255, b = 0; for (const e of q) { a = Math.min(a, e[k]); b = Math.max(b, e[k]); } const s = (b - a) * Math.sqrt(q.length) * [.9, 1.2, .7][k]; if (s > bs) { bs = s; bi = n; bc = k; } } }); if (bi < 0) break; const q = X[bi].sort((a, b) => a[bc] - b[bc]), m = q.length >> 1; X.splice(bi, 1, q.slice(0, m), q.slice(m)); }
    let C = X.map(q => [0, 1, 2].map(k => q.reduce((s, e) => s + e[k], 0) / q.length)); const near = e => { let b = 0, bd = 1e9; C.forEach((c, n) => { const s = 2 * (c[0] - e[0]) ** 2 + 4 * (c[1] - e[1]) ** 2 + 3 * (c[2] - e[2]) ** 2; if (s < bd) { bd = s; b = n; } }); return b; };
    for (let t = 0; t < 5; t++) { const G = C.map(() => [0, 0, 0, 0]); for (const e of B) { const g = G[near(e)]; for (let k = 0; k < 3; k++) g[k] += e[k]; g[3]++; } C = C.map((c, n) => G[n][3] ? G[n].slice(0, 3).map(v => v / G[n][3]) : c); }
    const o = mk(w, h), y = o.getContext('2d'), D = y.createImageData(w, h); B.forEach((e, n) => { const c = C[near(e)]; D.data.set([Math.round(c[0]), Math.round(c[1]), Math.round(c[2]), 255], n * 4); }); y.putImageData(D, 0, 0); return o; }
  /* the real one: 1100 dots at the most, and never a heavy file */
  function real(src, p) { let m = Math.min(1100, Math.max(p[2], p[3])); for (let t = 0; ; t++) { const k = m / Math.max(p[2], p[3]), c = mk(Math.round(p[2] * k), Math.round(p[3] * k)), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, ...p, 0, 0, c.width, c.height); const s = c.toDataURL('image/jpeg', t ? .74 : .84); if (s.length < 400000 || t > 6) return s; m *= .8; } }
  $i('phSave').onclick = async () => { if (!E.im) return; const k = E.s, p = part(), b = $i('phSave'), done = btnBusy(b); msg('');
    try { const t = DIM[k].map(([w, h], i) => dots(E.im, p, w, h, [18, 28, 40][i]).toDataURL('image/png')), r = real(E.im, p), a = await srv('photoAdd', {t, b: r, k}), q = {u: me(), id: a.id, k};
      if (box) await (await box()).put('/m2photo/' + a.id, new Response(r)).catch(() => {}); BIG.set(q.u + ':' + q.id, r); if (WALLET.raw) WALLET.raw.ph = {...(WALLET.raw.ph || {}), [a.id]: k};
      await take(q, t); done(); sfx('rare'); const n = '#' + q.u + ':' + q.id + ':' + k + E.k0.slice(1); if (pick) choose(n); else { M.classList.remove('ed'); E.im = null; grid(); }
    } catch (e) { done(); msg(e.message); } };
  /* the tile that opens the window: a little framed picture of hills */
  let IC = ''; P.icon = () => IC || (IC = dress(HILL, 'wf1').toDataURL());

  /* ---------- the panel under the ghost: which kind, which shape, how big, and then the photo ---------- */
  const B = document.createElement('div'); B.id = 'phBar'; B.className = 'panel'; let bo = null, bs = ''; $i('phone').append(B);
  const KIND = [['f', 'Frame'], ['g', 'Gold'], ['c', 'Canvas'], ['p', 'Poster']], SHAPE = {s: [14, 14], w: [20, 14], t: [12, 18]};
  P.bar = o => { const was = bo; bo = o; if (!o) { if (was) { B.classList.remove('on'); $i('phone').classList.remove('phHang'); bs = ''; } return; } const q = split(o.n), k = q.k, real = q.u !== '0', s = o.n + !!o.del + !!o.ok; $i('phone').classList.add('phHang'); B.classList.add('on');
    if (s !== bs) { bs = s; B.innerHTML = `<div class="phRow kd">${KIND.map(([c, t]) => `<button class="btn${k[1] === c ? ' sel' : ''}" data-v="1${c}"><img src="${blank('w' + c + 1).toDataURL()}" alt="">${t}</button>`).join('')}</div>
      <div class="phRow sz">${Object.entries(SHAPE).map(([c, [w, h]]) => `<button class="btn${k[0] === c ? ' sel' : ''}" data-v="0${c}" aria-label="${{s: 'Square', w: 'Wide', t: 'Tall'}[c]}"><i style="width:${w}px;height:${h}px"></i></button>`).join('')}<span></span>${['S', 'M', 'L'].map((t, i) => `<button class="btn${+k[2] === i + 1 ? ' sel' : ''}" data-v="2${i + 1}" aria-label="${['Small', 'Medium', 'Large'][i]}">${t}</button>`).join('')}</div>
      <div class="phRow go"><button class="btn sq" data-do="no" title="Cancel">${ic('cross', 2, 'solo')}</button>${o.del ? `<button class="btn sq" data-do="del" title="Take it down">${ic('bin', 2, 'solo')}</button>` : ''}<button class="btn${real ? '' : ' red'}" data-do="pick">${real ? 'Change photo' : 'Choose photo'}</button>${real ? '<button class="btn red" data-do="yes">Hang it</button>' : ''}</div>`; }
    const y = B.querySelector('[data-do=yes]'); if (y) y.disabled = !o.ok; };
  B.addEventListener('click', e => { const b = e.target.closest('button'), o = bo; if (!b || !o || b.disabled) return; e.stopPropagation(); const q = split(o.n); if (b.dataset.v) { const i = +b.dataset.v[0], c = b.dataset.v[1], k = q.k.slice(0, i) + c + q.k.slice(i + 1); if (k === q.k) return; sfx('click'); P.last(k); o.set(i ? '#' + q.u + ':' + q.id + ':' + k : '#0:blank:' + k); return; }   // another shape: that photo was cut for the old one
    const d = b.dataset.do; if (d === 'pick') { sfx('click'); P.open(n => { const r = split(n), k = r.k[0] + q.k.slice(1); P.last(k); o.set('#' + r.u + ':' + r.id + ':' + k); }, q.k); } else if (d === 'yes') o.yes(); else if (d === 'del') { sfx('close'); o.del(); } else { sfx('close'); o.no(); } });
  for (const t of ['pointerdown', 'touchstart']) B.addEventListener(t, e => e.stopPropagation());
  document.head.insertAdjacentHTML('beforeend', `<style>#phone#phone#phone #phBar{display:none;position:absolute;left:10px;right:10px;bottom:var(--dk,16px);z-index:30;padding:0 2px 2px;visibility:visible!important;pointer-events:auto!important}#phone#phone#phone #phBar.on{display:block}#phone#phone#phone.land #phBar{left:auto;right:var(--uR,16px);width:min(400px,50%)}
#phBar .phRow:first-child{margin-top:0}#phBar .kd .btn{flex-direction:column;height:56px;font-size:14px;gap:3px;padding:3px 2px 5px}#phBar .kd img{height:24px;image-rendering:pixelated}#phBar .sz .btn{flex:1}#phBar .sz span{width:10px}#phBar .go .sq{flex:none;width:46px}#phone.phHang :is(#decorBar,#joy){visibility:hidden!important}</style>`);

  /* ---------- in a cabin: stand by one and the hand is there, or tap it ---------- */
  on.push(() => { if (typeof DECOR !== 'undefined' && DECOR.on && DECOR.ghost && DECOR.ghost.id[0] === '#') decorTray(); });
  P.gone.push(n => { if (DECOR.on) { DECOR.list = DECOR.list.filter(p => p[0] !== n); if (DECOR.ghost && DECOR.ghost.id === n) DECOR.ghost = null; decorTray(); } const m = DECOR.all[NET.uid]; if (m && m.in) m.in = m.in.filter(p => p[0] !== n); });
  const room = () => { const m = WL.me; return m && scene === scenes.town && m.loc >= 0 && m.loc < 10 && (NET.world || DLAB()) && !GAME.on && !DECOR.on && !WL.fading && !m.ko && !document.querySelector('.modal.on') ? m.loc : -1; };
  const hung = l => { const L = []; for (const [u, m] of Object.entries(decorFolk())) if (+m.s === l) for (const p of (DECOR.all[u] || {}).in || []) if (p[0][0] === '#' && IMG['decor/' + p[0]]) L.push(p); return L; };
  const by = () => { const l = room(), m = WL.me; if (l < 0 || up) return null; let b = null, bd = 1e9; for (const p of hung(l)) { if (p[3] === 1) { if (!wall3()) continue; const q = W3D.now().P.from(326, 480 + p[1]), d = Math.hypot(q[0] - m.x, q[1] - m.y); if (d < 44 && d < bd) { bd = d; b = p; } continue; } if (m.y > ROOM.floor[1] + 48) continue; const d = Math.abs(p[1] - m.x); if (d < Math.max(20, IMG['decor/' + p[0]].width / 2 + 6) && d < bd) { bd = d; b = p; } } return b; };
  const btn = rndBtn('phBtn', 'use', 'Look'); btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const p = by(); if (p) P.view(p[0]); });
  cv.addEventListener('pointerdown', e => { const l = room(); if (l < 0 || up || e.button) return; const L = hung(l); if (!L.length) return; const q0 = window.wallXY && wallXY(e) || wxy(e), q1 = window.wallXY && wallXY(e, 1) || [-99, -99], [hx, hy] = wxy(e), m = WL.me; if (Math.abs(hx - m.x) < 12 && hy > m.y - 40 && hy < m.y + 6) return;
    for (let i = L.length - 1; i >= 0; i--) { const p = L[i], im = IMG['decor/' + p[0]], q = p[3] === 1 ? q1 : q0; if (Math.abs(q[0] - p[1]) <= im.width / 2 + 1 && q[1] <= p[2] + 1 && q[1] >= p[2] - im.height - 1) { e.stopImmediatePropagation(); e.preventDefault(); P.view(p[0]); return; } } }, true);
  setInterval(() => { const s = !!by() && !(typeof hudBusy === 'function' && hudBusy(WL.me)); if (btn.classList.contains('on') !== s) btn.classList.toggle('on', s); if (!s) return;
    const pb = $i('punchBtn'), v = pb && pb.style.getPropertyValue('--pb'); if (v && !btn.style.getPropertyValue('--pb')) btn.style.setProperty('--pb', v); if (pb && getComputedStyle(pb).display !== 'none') { const b = parseFloat(pb.style.bottom || getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = b + 94 + 'px'; } else rndShow(btn, true); }, 120);
  return P;
})();
