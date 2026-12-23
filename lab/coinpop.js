/* ================= COINS FOR YOU: THE POP-UP (7 Dec 2026) =================
   One card for coins that come to you from someone, in the YOU GOT card's place, with a shower of his coin (the BUY_COIN frames, 2 screen
   pixels a dot like the coin shop's show), the amount counting up with a coin tick, and the coins on the top bar counting up with it (coinHold).
     GIFT    (his ask: "make it a lot more obvious when someone gives you coins") "<name> sent you N coins!" with the sender's face.
             friends.js hands every gift that arrives to coinPop({kind: 'gift', ...}).
     SENT    the sender's side: "Sent N coins to <name>" with the friend's face (no shower, the coins fly out).
     THANKS  (his ask: "give everyone thats completed and will complete the Pip quest 2000 coins. give them a pop up notification next time they
             load into the world") Pip and the Glimmerkin King on the card. The SERVER decides (functions/quest.js): wallet.q.r2k = 1 paid, card not
             seen; 2 = seen. A finisher with no r2k asks once (op qthanks) and is paid; the card shows once out in the town with nothing else up,
             and OK tells the server it was seen (qthanksSeen), so it never shows again on any phone.
   WHEN: a card waits until the screen is clear (no loader, cutscene, fight or other window); THANKS also waits to be out in the town.
   THE LAB: window.coinPopLab('gift' | 'sent' | 'thanks'), also on the Sea menu. */
(() => {
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const V = typeof BUILD !== 'undefined' ? '?v=' + BUILD : '';
  const pic = s => { const i = new Image(); i.src = s + V; return i; };
  const PIP = pic('assets/final/pip/well-front.png'), KING = pic('assets/final/king/front.png');
  const fmt = n => (n | 0).toLocaleString('en-AU');

  /* ---------- the card ---------- */
  const d = document.createElement('div'); d.className = 'modal panel'; d.id = 'coinPop';
  d.innerHTML = '<div class="mhead"><b id="cpTitle"></b></div><div id="cpStage"><canvas id="cpCv" width="120" height="76"></canvas><img id="cpFace" alt="" referrerpolicy="no-referrer"></div>'
    + '<h3 id="cpLine"></h3><div id="cpAmt"></div><div class="row"><button class="btn go" id="cpOk">OK</button></div>';
  const ref = $('#beerModal'); ref.parentNode.insertBefore(d, ref);
  const st = document.createElement('style');
  st.textContent = '#coinPop{z-index:31;text-align:center;padding:12px;left:50%;right:auto;width:min(320px,calc(100% - 24px));top:50%;bottom:auto;transform:translate(-50%,-50%);box-sizing:border-box}'
    + '#coinPop.on{animation:cpIn .28s cubic-bezier(.2,1.5,.4,1)}@keyframes cpIn{from{transform:translate(-50%,-50%) scale(.6);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}'
    + '#coinPop .mhead{text-align:left}#coinPop .mhead b{color:#ffd25e}'
    + '#cpStage{position:relative;width:240px;max-width:100%;margin:2px auto 8px;border:3px solid #ffd25e;border-radius:6px;background:#1b1532;box-shadow:inset 0 0 0 3px #0f0b1e,0 0 0 3px #0f0b1e;line-height:0;overflow:hidden}'
    + '#cpCv{width:240px;max-width:100%;height:auto;aspect-ratio:120/76;image-rendering:pixelated;display:block}'
    + '#cpFace{position:absolute;left:50%;top:50%;width:72px;height:72px;margin:-40px 0 0 -36px;border:4px solid #0f0b1e;border-radius:8px;background:#332b57;image-rendering:pixelated;object-fit:cover;box-shadow:0 0 0 3px #ffd25e;display:none}'
    + '#coinPop.face #cpFace{display:block;animation:cpBob 1.6s steps(2) infinite}@keyframes cpBob{50%{transform:translateY(-3px)}}'
    + '#cpLine{margin:4px 0 2px;line-height:1.2}'
    + "#cpAmt{display:flex;align-items:center;justify-content:center;gap:8px;font:700 32px 'Pixelify Sans';color:#ffd25e;letter-spacing:1px;text-shadow:3px 0 #0f0b1e,-3px 0 #0f0b1e,0 3px #0f0b1e,0 -3px #0f0b1e,3px 3px #0f0b1e,-3px -3px #0f0b1e,3px -3px #0f0b1e,-3px 3px #0f0b1e;margin:2px 0 8px}"
    + '#cpAmt img{width:28px;height:28px;image-rendering:pixelated}#coinPop.sent #cpAmt{color:#fff}'
    + '#coinPop .row{justify-content:center}#coinPop .btn{font-size:17px;padding:8px 26px 11px}';
  document.head.appendChild(st);

  /* ---------- the shower: coins from the top, bouncing into a pile; for SENT they fly off to the right ---------- */
  const cv = $('#cpCv'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const C = {P: [], pile: null, raf: 0, t0: 0, last: 0, kind: '', amt: 0, shown: -1, tick: 0, hud: null};
  const frames = () => typeof BUY_COIN === 'function' ? BUY_COIN() : null;
  function drawPeople(t) {   // THANKS: Pip and the King stand on the pile, side by side, a little bob each (their own art at 1x: 2 screen px a dot, like the coins)
    const b = k => Math.floor((t / 420 + k) % 2);
    for (const [im, x, k] of [[PIP, 30, 0], [KING, 62, 1]]) if (im.complete && im.width) { const y = H - im.height - 6 + b(k);
      g.fillStyle = 'rgba(1,3,46,.35)'; g.fillRect(x + 6, H - 7, im.width - 12, 2); g.drawImage(im, x, y); } }
  function step(now) {
    if (!d.classList.contains('on')) { C.raf = 0; return; }
    const dt = Math.min(.05, (now - (C.last || now)) / 1000), t = (now - C.t0) / 1000; C.last = now; const fr = frames();
    g.clearRect(0, 0, W, H);
    // a soft gold glow behind, in flat rings (no blur)
    for (const [r, a] of [[46, .10], [34, .12], [22, .14]]) { g.fillStyle = `rgba(255,210,94,${a})`; for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y) * 1.4); g.fillRect(W / 2 - hw, Math.round(H * .45) + y, hw * 2, 1); } }
    if (fr) {
      if (C.kind !== 'sent' && t < 2.6 && Math.random() < .55) C.P.push({x: Math.random() * (W - 10) - 5, y: -20, vx: (Math.random() - .5) * 20, vy: 30 + Math.random() * 40, f: Math.random() * 6, fs: 8 + Math.random() * 8});
      if (C.kind === 'sent' && t < 1.2 && Math.random() < .5) C.P.push({x: W / 2 - 10, y: H / 2 - 10, vx: 60 + Math.random() * 60, vy: -40 - Math.random() * 40, f: 0, fs: 10, fly: 1});
      for (let i = C.P.length - 1; i >= 0; i--) { const q = C.P[i]; q.vy += 160 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.f += q.fs * dt;
        if (!q.fly) { const xi = Math.max(0, Math.min(W - 1, Math.round(q.x + 10))); if (q.vy > 0 && q.y + 20 >= C.pile[xi] && C.pile[xi] > (C.kind === 'thanks' ? H - 14 : H * .4)) {   // the pile stays low (Pip and the King stand in it)   // landed: it joins the pile
            C.done.push([Math.round(q.x), Math.round(C.pile[xi] - 20), [0, 1, 5][(Math.random() * 3) | 0]]); for (let k = -8; k <= 8; k++) { const xx = xi + k; if (xx >= 0 && xx < W) C.pile[xx] = Math.min(C.pile[xx], C.pile[xi] - (Math.abs(k) < 4 ? 3 : 1.4)); }
            if (C.done.length > 160) C.done.shift(); C.P.splice(i, 1); continue; } }
        if (q.y > H + 24 || q.x > W + 24) { C.P.splice(i, 1); continue; } }
      for (const c of C.done) g.drawImage(fr[c[2]], c[0], c[1]);
      for (const q of C.P) g.drawImage(fr[Math.floor(q.f) % 6], Math.round(q.x), Math.round(q.y));
      if (C.kind === 'thanks') drawPeople(now);   // in front of the rain
      // a few white glints that come and go
      g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { const ph = (t * 1.3 + k * .37) % 1; if (ph > .3) continue; const gx = (k * 47 + 13) % W, gy = (k * 29 + 9) % (H - 20); g.fillRect(gx, gy, 1, 1); if (ph < .15) { g.fillRect(gx - 1, gy, 3, 1); g.fillRect(gx, gy - 1, 1, 3); } }
    } else if (C.kind === 'thanks') drawPeople(now);
    // the amount counts up (quick, then easing in), a coin tick every few steps; the top bar's coins count with it
    const k = Math.min(1, 1 - Math.pow(1 - Math.min(1, Math.max(0, t - .25) / 1.6), 3)), want = Math.round(C.amt * k);
    if (want !== C.shown) { C.shown = want; $('#cpAmt').lastChild.textContent = (C.kind === 'sent' ? '-' : '+') + fmt(want); C.tick -= dt;
      if (C.tick <= 0 && want < C.amt) { C.tick = .07; sfx('cas_coin'); } if (want === C.amt) sfx('coin');
      if (C.hud != null) { if (typeof coinHold === 'function') coinHold(C.hud + want); if (want === C.amt && typeof coinFree === 'function') { coinFree(); C.hud = null; } } }
    C.raf = requestAnimationFrame(step); }

  /* ---------- the queue ---------- */
  const Q = [];
  const OVER = ['winFx', 'buyFx', 'clk', 'nightOne', 'raceEd', 'hntVig'];
  function clear(kind) {
    if (d.classList.contains('on') || document.visibilityState !== 'visible') return false;
    const L = document.getElementById('loader'); if (L && !L.classList.contains('off')) return false;
    if (/(Cut|Fight|Mash)\b/.test(($('#phone') || {}).className || '')) return false;
    for (const id of OVER) { const e = document.getElementById(id); if (e && getComputedStyle(e).display !== 'none') return false; }
    if (kind === 'sent') return true;   // you just pressed Send: straight away
    if ([...document.querySelectorAll('#phone .modal.on')].some(m => !/^(friendsModal|giftModal)$/.test(m.id))) return false;   // a gift may show over Social, nothing else
    if (kind === 'thanks') { const th = $('#townHud'); if (typeof scene === 'undefined' || scene !== scenes.town || !th || !th.classList.contains('on') || typeof WL === 'undefined' || !WL.me || WL.fading) return false; }
    return true; }
  function show(o) {
    C.kind = o.kind; C.amt = Math.max(0, o.amt | 0); C.shown = -1; C.tick = 0; C.P = []; C.done = []; C.pile = new Float32Array(W).fill(H); C.t0 = C.last = performance.now(); C.done0 = o.done || null;
    d.className = 'modal panel ' + o.kind + (o.face ? ' face' : '');
    $('#cpTitle').textContent = o.title; $('#cpLine').textContent = o.line;
    $('#cpAmt').innerHTML = `<img src="${window.M2_COIN || ''}" alt=""><span></span>`;
    const f = $('#cpFace'); if (o.face) f.src = o.face; else f.removeAttribute('src');
    // the top bar: from what you had before, up to what you have now (a gift is already in the wallet by the time this shows)
    C.hud = o.kind !== 'sent' && typeof coins !== 'undefined' && coins >= C.amt ? coins - C.amt : null; if (C.hud != null && typeof coinHold === 'function') coinHold(C.hud);
    if (o.kind === 'sent') { const gm = $('#giftModal'); if (gm) gm.classList.remove('on'); }
    d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); sfx(o.kind === 'sent' ? 'coin' : 'rare');
    if (!C.raf) C.raf = requestAnimationFrame(step); }
  $('#cpOk').onclick = () => { d.classList.remove('on'); sfx('close'); if (C.hud != null && typeof coinFree === 'function') coinFree(); C.hud = null; const f = C.done0; C.done0 = null; if (f) try { f(); } catch (e) {} };
  setInterval(() => { if (!Q.length) return; const i = Q.findIndex(o => clear(o.kind)); if (i >= 0) show(Q.splice(i, 1)[0]); }, 400);
  // o = {kind: 'gift' | 'sent' | 'thanks', title, line, amt, face (a picture's address), done (after OK)}
  window.coinPop = o => { if (!o || !(o.amt > 0)) return; Q.push(o); const i = Q.findIndex(q => clear(q.kind)); if (i >= 0) show(Q.splice(i, 1)[0]); };

  /* ---------- THE KING'S THANKS: the server says when (wallet.q.r2k) ---------- */
  const T = {asked: false, queued: false, amt: 2000};   // amt = functions/quest.js THANKS
  const thanksCard = () => ({kind: 'thanks', title: 'THANK YOU!', line: 'Pip and the Glimmerkin King thank you!', amt: T.amt,
    done: () => { if (isLab() && T.lab) { T.lab = 0; return; } if (typeof srv === 'function') srv('qthanksSeen').catch(() => { T.queued = false; }); }});
  { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); const q = w && w.q; if (!q || (q.s | 0) < 7) return;
      if (!q.r2k && !T.asked && typeof srv === 'function') { T.asked = true; srv('qthanks').then(r => { if (r && r.amt) T.amt = r.amt | 0; }, e => { if (/connection/i.test((e && e.message) || '')) T.asked = false; }); }   // only a lost connection asks again   // an old finisher: the server pays (once ever)
      else if (q.r2k === 1 && !T.queued) { T.queued = true; coinPop(thanksCard()); } }; }

  /* ---------- COINS GIVEN BACK (functions/index.js COMPS): wallet.cmp[id] = 1 paid, card not seen; 2 seen ---------- */
  const CMP = {seen: new Set(), lab: 0, amt: {slots1: 3000}};
  const compCard = id => ({kind: 'gift', title: 'COINS BACK!', line: 'Sorry the slot button looked broken. Here are your coins back!', amt: CMP.amt[id] || 0,
    done: () => { if (isLab() && CMP.lab) { CMP.lab = 0; return; } if (typeof srv === 'function') srv('compSeen', {id}).catch(() => CMP.seen.delete(id)); }});
  { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments); const c = w && w.cmp; if (!c) return;
      for (const id of Object.keys(c)) if (c[id] === 1 && !CMP.seen.has(id) && CMP.amt[id]) { CMP.seen.add(id); coinPop(compCard(id)); } }; }

  /* ---------- THE LAB ---------- */
  window.coinPopLab = k => { if (!isLab()) { if (typeof toast === 'function') toast('Only in the lab on this computer'); return; }
    if (k === 'gift') coinPop({kind: 'gift', title: 'COINS!', line: 'anthony sent you 500 coins!', amt: 500, face: typeof face === 'function' ? face('ufo') : ''});
    else if (k === 'sent') coinPop({kind: 'sent', title: 'SENT!', line: 'Sent 500 coins to anthony', amt: 500, face: typeof face === 'function' ? face('ufo') : ''});
    else if (k === 'thanks') { T.lab = 1; coinPop(thanksCard()); }
    else if (k === 'refund') { CMP.lab = 1; coinPop(compCard('slots1')); } };
  if (typeof LAB !== 'undefined' && LAB) { const add = () => { const gl = document.querySelector('#seaLabModal .slg'); if (!gl) return false;
      for (const [n, k] of [['Coins: gift arrives', 'gift'], ['Coins: gift sent', 'sent'], ["Coins: the King's thanks", 'thanks']]) {
        const b = document.createElement('button'); b.className = 'btn'; b.textContent = n; b.onclick = () => { document.querySelectorAll('.modal.on').forEach(q => q.classList.remove('on')); coinPopLab(k); }; gl.appendChild(b); } return true; };
    if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 1000); setTimeout(() => clearInterval(t), 60000); } }
})();
