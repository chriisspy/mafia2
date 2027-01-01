/* ================= QUEST BADGES (4 Dec 2026, his ask: "badges ... to show the quests they've completed") =================
   A 16 x 16 badge beside a player's name for each big quest they have finished. His picks from the concepts (mafia2-art/badges/concepts):
     Blight's Crest       assets/badges/blight.png       Captain Blight beaten (the pirate quest, wallet.pq >= 14)
     Glimmerkin Keystone  assets/badges/glimmerkin.png   the Glimmerkin hunt finished (wallet.q.s >= 7, the King's reward)
   WHO HAS THEM comes from the SERVER: lb/{uid}/bg = {b: 1, g: 1}, written only by functions/badges.js from the wallet (after qking, blWin, pqLoot,
   and the op `badges`, asked once a session here as the backfill). A phone can't write lb/, so nobody can fake one for the others to see.
   Your OWN badges follow your own quest steps (QUEST.s, PQ.s) so they show the moment you finish.
   WHERE: over the head with the name tag (badges LEFT of the name, the tag lifted so they clear the head; Blight then Glimmerkin), in the players
   list, on the leaderboard. Tap one in a list: its name.
   (8 Dec, his note "slightly too big") over the head they are the 12 x 12 redraws (assets/badges/*-s.png, made by
   mafia2-art/fixes-8dec/badges/badges12.py), still one badge pixel = one game pixel; the lists and the Inventory keep the 16 x 16 art.
   SHOW OR HIDE (8 Dec, his ask): the Inventory's "Show badges" switch -> op badgeShow {on} (functions/badges.js). Hidden = wallet.bh = 1 and h: 1 on
   the card, so every phone leaves them off (over the head, players list, leaderboard); your Inventory still shows the ones you own.
   For other windows: window.myBadges() (the ones on show) / window.myBadgesOwned() (all yours, for the Inventory) / window.badgesFor(uid)
   -> [{id, name, line, img}], window.badgeHTML(list) -> <img>s, window.badgesShown() -> true/false, window.badgesShow(on) -> a promise.
   Lab (this computer, ?lab): badgesLab('both' | 'blight' | 'glim' | 'none' | 'others' | 'othersHidden' | 'clear'). */
(() => {
  const DEFS = [   // the order they stand in, left to right
    {k: 'b', id: 'blight', name: "Blight's Crest", line: 'defeated Captain Blight', src: 'assets/badges/blight.png'},
    {k: 'g', id: 'glimmerkin', name: 'Glimmerkin Keystone', line: 'finished the Glimmerkin quest', src: 'assets/badges/glimmerkin.png'},
    {k: 'yh', id: 'ynhelp', name: 'The Open Letter', line: 'set the Postman free', src: 'assets/badges/ynhelp.png'},   // "You're Next" (10 Dec 2026): the Help ending, white
    {k: 'yk', id: 'ynkill', name: 'The Black Letter', line: 'became the Postman', src: 'assets/badges/ynkill.png'},   // the Kill ending, black (one ending per account, so never both)
    {k: 'l', id: 'lake', name: 'The Kept Lamp', line: 'brought June home', src: 'assets/badges/lake.png'},   // the lake in Parkville (31 Dec 2026): wallet.mad >= 14
  ];
  const PX = 12, V = typeof BUILD !== 'undefined' ? '?v=' + BUILD : '';   // over the head: the 12 x 12 art
  const IMG = {}; for (const d of DEFS) { const i = new Image(); i.src = d.src.replace('.png', '-s.png') + V; IMG[d.k] = i; }
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const LABK = 'm2lab_badges';
  let LABB = (() => { try { return JSON.parse(localStorage.getItem(LABK) || 'null') || {}; } catch (e) { return {}; } })();   // {me: {b,g}, others: {name: {b,g,h}}, hide: 1}
  let BH = null, BHP = 0;   // your choice: 1 = hidden, 0 = shown, null = the wallet has not said yet; BHP = a change on its way to the server

  /* ---------- who has which ---------- */
  const CARD = {}, REFS = new Map();   // uid -> {b, g} from lb/{uid}/bg
  function watch(uid) {
    if (!uid || REFS.has(uid) || typeof NET === 'undefined' || !NET.db) return;
    const r = NET.db.ref('lb/' + uid + '/bg'); REFS.set(uid, r);
    r.on('value', s => { const v = s.val(); if (v) CARD[uid] = v; else delete CARD[uid]; repaint(); }, () => {});
  }
  const myUid = () => (typeof NET !== 'undefined' && NET.uid) || null;
  function mineFlags() {
    if (isLab() && LABB.me) return LABB.me;
    const o = {}; if (typeof QUEST !== 'undefined' && (QUEST.s | 0) >= 7) o.g = 1; if (typeof PQ !== 'undefined' && (PQ.s | 0) >= 14) o.b = 1;
    try { if (localStorage.getItem('m2_yn_end') === '1') { const p = localStorage.getItem('m2_yn_pick'); if (p === 'help') o.yh = 1; else if (p === 'kill') o.yk = 1; } } catch (e) {}   // the ending seen on this phone (next.js)
    try { if (typeof WALLET !== 'undefined' && WALLET.raw && (WALLET.raw.mad | 0) >= 14) o.l = 1; } catch (e) {}
    const c = CARD[myUid()]; if (c) { if (c.l) o.l = 1; if (c.g) o.g = 1; if (c.b) o.b = 1; if (c.yh) o.yh = 1; if (c.yk) o.yk = 1; }
    return o;
  }
  const hidden = () => isLab() ? !!LABB.hide : BH != null ? !!BH : !!(CARD[myUid()] && CARD[myUid()].h);
  const shown = f => f && f.h ? {} : f;   // a card with h: 1 shows nothing
  const mine = () => hidden() ? {} : mineFlags();
  function flagsFor(uid) { if (!uid) return {}; if (uid === myUid() || uid === 'me') return mine(); watch(uid); return shown(CARD[uid]) || {}; }
  const list = f => DEFS.filter(d => f && !f.h && f[d.k]).map(d => ({id: d.id, name: d.name, line: d.line, img: d.src + V, imgS: d.src.replace('.png', '-s.png') + V}));
  window.myBadges = () => list(mine());
  window.myBadgesOwned = () => list(mineFlags());
  window.badgesShown = () => !hidden();
  window.badgesShow = on => { on = !!on; const was = BH;
    if (isLab()) { LABB.hide = on ? 0 : 1; try { localStorage.setItem(LABK, JSON.stringify(LABB)); } catch (e) {} repaint(); return Promise.resolve(); }
    if (typeof srv !== 'function') return Promise.resolve();
    BH = on ? 0 : 1; BHP++; repaint();   // straight away here; the server tells everyone else
    return srv('badgeShow', {on}).then(r => { BHP--; if (r) { BH = r.bh ? 1 : 0; if (r.bg !== undefined && myUid()) { if (r.bg) CARD[myUid()] = r.bg; else delete CARD[myUid()]; } } repaint(); },
      e => { BHP--; BH = was; repaint(); throw e; }); };
  window.badgeList = f => list(f);
  window.badgeLabFlags = n => isLab() && LABB.others ? LABB.others[n] || null : null;   // (badgeList leaves out a card with h: 1)
  window.badgesFor = uid => list(flagsFor(uid));
  // (8 Dec, his ask) in the lists too: the 12 x 12 art at 2x (24 css px), so they sit next to the name like they do over the head
  window.badgeHTML = (L, cls) => (L || []).map(b => `<img class="bdg${cls ? ' ' + cls : ''}" src="${b.imgS || b.img}" data-bdg="${b.id}" alt="${b.name}" draggable="false">`).join('');

  // a name over a head -> whose it is ('You' is you; another player by the name the town shows for them)
  function flagsByName(txt) {
    if (txt === 'You') return mine();
    if (isLab() && LABB.others && LABB.others[txt]) return shown(LABB.others[txt]);
    if (typeof PEOPLE !== 'undefined') { const p = PEOPLE.find(q => q && q.uid && q.n === txt); if (p) return flagsFor(p.uid); }
    if (typeof NET !== 'undefined' && NET.ents) for (const e of NET.ents.values()) if (e && e.uid && e.n === txt) return flagsFor(e.uid);
    return null;
  }

  /* ---------- over the head ---------- */
  // label() puts the name's baseline 4 css px over the head. With badges, the row is [badges][gap][name], centred on the head as a whole,
  // the badges' feet 4 css px over the head and the name centred on them. One badge pixel = one game pixel (S), like everything in the world.
  { const nt = nameTag; nameTag = function (hit, txt, col) {
      const f = hit && flagsByName(txt), L = f ? DEFS.filter(d => f[d.k] && IMG[d.k].complete && IMG[d.k].naturalWidth) : [];
      if (!L.length) return nt.apply(this, arguments);
      const sz = TAG * DPR; ctx.save(); ctx.font = `600 ${sz}px "Pixelify Sans"`; const tw = ctx.measureText(txt).width; ctx.restore();
      const b = PX * S, gap = Math.max(1, Math.round(2 * DPR)), bw = L.length * b + (L.length - 1) * Math.max(1, Math.round(S)), G = bw + gap + tw;
      const cx = (hit.cx - (cam.fx || 0)) * S, top = (hit.top - (cam.fy || 0)) * S;
      const bx = Math.round(cx - G / 2), by = Math.round(top - 4 * DPR - b);
      ctx.save(); ctx.imageSmoothingEnabled = false;
      L.forEach((d, i) => ctx.drawImage(IMG[d.k], bx + i * (b + Math.max(1, Math.round(S))), by, b, b));
      ctx.restore();
      const tx = bx + bw + gap + tw / 2, base = by + b / 2 + sz * 0.32;   // the name's middle on the badges' middle
      return nt.call(this, {...hit, cx: tx / S + (cam.fx || 0), top: (base + 4 * DPR) / S + (cam.fy || 0)}, txt, col);
    }; }

  /* ---------- in lists: the players list, the leaderboard ---------- */
  function decorate() {
    const L = document.getElementById('plList'); if (!L) return;
    for (const r of L.querySelectorAll('.plr[data-u]')) {
      const b = r.querySelector('.pt b'); if (!b) continue;
      const lab = isLab() && LABB.others && LABB.others[b.textContent.trim()];   // the lab's pretend players, by name
      const html = badgeHTML(lab ? badgeList(lab) : badgesFor(r.dataset.u), 'plB'), had = b.querySelector('.bdgs');
      if (had && had.dataset.h === html) continue; if (had) had.remove();
      if (html) { const s = document.createElement('span'); s.className = 'bdgs'; s.dataset.h = html; s.innerHTML = html; b.prepend(s); }
    }
  }
  if (typeof plPaint === 'function') { const pp = plPaint; window.plPaint = plPaint = function () { const r = pp.apply(this, arguments); decorate(); return r; }; }
  let rp = 0; function repaint() { if (rp) return; rp = requestAnimationFrame(() => { rp = 0; decorate(); }); }

  /* ---------- tap a badge: what it is ---------- */
  let tip = null, tipT = 0;
  document.addEventListener('click', e => {
    const im = e.target && e.target.closest && e.target.closest('img.bdg');
    if (!im) { if (tip) tip.remove(), tip = null; return; }
    e.stopPropagation(); e.preventDefault();
    const d = DEFS.find(q => q.id === im.dataset.bdg); if (!d) return;
    if (tip) tip.remove(); tip = document.createElement('div'); tip.className = 'bdgTip';
    tip.innerHTML = `<b>${d.name}</b><small>${d.line[0].toUpperCase() + d.line.slice(1)}</small>`;
    const host = document.getElementById('phone') || document.body; host.appendChild(tip);
    const hr = host.getBoundingClientRect(), r = im.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(6, Math.min(hr.width - w - 6, r.left - hr.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top - hr.top - tip.offsetHeight - 6 < 4 ? r.bottom - hr.top + 6 : r.top - hr.top - tip.offsetHeight - 6) + 'px';
    if (typeof sfx === 'function') sfx('click');
    clearTimeout(tipT); const t = tip; tipT = setTimeout(() => { if (tip === t) { t.remove(); tip = null; } }, 2600);
  }, true);

  document.head.insertAdjacentHTML('beforeend', `<style>
img.bdg{width:24px;height:24px;image-rendering:pixelated;vertical-align:middle;flex:none;cursor:pointer;-webkit-user-drag:none;background:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;box-shadow:none!important;filter:none!important}
.bdgs{display:inline-flex;gap:2px;margin-right:6px;vertical-align:middle;flex:none}.bdgs:empty{display:none}
.plr .pt b{display:flex;align-items:center;min-height:24px}
.lbWho b{display:flex;align-items:center;min-height:24px}.lbWho b .bdgs{margin:0 5px 0 0}
/* (8 Dec, his ask) both lists on a phone held sideways. The leaderboard is a whole-screen window: the game's sideways rule for windows
   (#phone.land .modal:not(...)) made it a short box centred on the screen, its top (the month, the X, the title) off the top edge. */
#phone.land #boardModal{width:auto!important;height:auto!important;margin:0!important;overflow:hidden!important;transform:none!important}
#phone.land #playersModal.on{display:flex;flex-direction:column;overflow:hidden}#phone.land #playersModal .mhead{flex:none}
#phone.land #plList{flex:1 1 auto;min-height:0;max-height:none;padding-bottom:2px}
.bdgTip{position:absolute;z-index:999;max-width:230px;padding:6px 9px 7px;background:#1a1430;color:#fff;border:2px solid #0c0919;border-radius:6px;box-shadow:0 3px 0 #0c0919;pointer-events:none;text-align:center;font:600 13px "Pixelify Sans";line-height:1.25}
.bdgTip b{display:block;color:#ffd25e;letter-spacing:.5px}.bdgTip small{display:block;font-size:12px;opacity:.85}
</style>`);

  /* ---------- the backfill: once a session, the server writes your card from your wallet ---------- */
  let asked = false;
  { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments);
      if (w && !isLab() && !BHP) { const h = w.bh ? 1 : 0; if (h !== BH) { BH = h; repaint(); } }   // your show/hide choice, as the server keeps it
      if (asked || isLab() || !w || typeof srv !== 'function') return;
      if (myUid()) watch(myUid());
      const c = CARD[myUid()] || {}, need = (((w.q && w.q.s) | 0) >= 7 && !c.g) || ((w.pq | 0) >= 14 && !c.b);
      if (need) { asked = true; srv('badges', {}).catch(() => {}); } }; }   // once a session at most, and only for someone who has finished one

  /* ---------- the lab ---------- */
  window.badgesLab = k => {
    if (!isLab()) { if (typeof toast === 'function') toast('Only in the lab on this computer'); return; }
    if (k === 'both') LABB.me = {b: 1, g: 1}; else if (k === 'blight') LABB.me = {b: 1}; else if (k === 'glim') LABB.me = {g: 1}; else if (k === 'white') LABB.me = {b: 1, g: 1, yh: 1}; else if (k === 'black') LABB.me = {b: 1, g: 1, yk: 1}; else if (k === 'none') LABB.me = {};
    else if (k === 'others') { LABB.others = {}; const P = (typeof PEOPLE !== 'undefined' ? PEOPLE : []).slice(1).map(p => p.n); [...P, 'mrmafia', 'lily_x', 'big_tom', 'sunnyd', 'ava_k', 'benji', 'noodle', 'the_don'].forEach((n, i) => { LABB.others[n] = [{b: 1, g: 1}, {g: 1}, {b: 1}, {}][i % 4]; }); }
    else if (k === 'othersHidden') { for (const n in LABB.others || {}) LABB.others[n] = Object.assign({}, LABB.others[n], {h: 1}); }   // as if they all switched theirs off
    else if (k === 'clear') LABB = {};
    try { localStorage.setItem(LABK, JSON.stringify(LABB)); } catch (e) {}
    repaint(); return LABB;
  };
})();
