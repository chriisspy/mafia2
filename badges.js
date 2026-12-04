/* ================= QUEST BADGES (4 Dec 2026, his ask: "badges ... to show the quests they've completed") =================
   A 16 x 16 badge beside a player's name for each big quest they have finished. His picks from the concepts (mafia2-art/badges/concepts):
     Blight's Crest       assets/badges/blight.png       Captain Blight beaten (the pirate quest, wallet.pq >= 14)
     Glimmerkin Keystone  assets/badges/glimmerkin.png   the Glimmerkin hunt finished (wallet.q.s >= 7, the King's reward)
   WHO HAS THEM comes from the SERVER: lb/{uid}/bg = {b: 1, g: 1}, written only by functions/badges.js from the wallet (after qking, blWin, pqLoot,
   and the op `badges`, asked once a session here as the backfill). A phone can't write lb/, so nobody can fake one for the others to see.
   Your OWN badges follow your own quest steps (QUEST.s, PQ.s) so they show the moment you finish.
   WHERE: over the head with the name tag (badges LEFT of the name, the tag lifted so they clear the head; Blight then Glimmerkin), in the players
   list, on the leaderboard. Tap one in a list: its name.
   For other windows (the inventory): window.myBadges() / window.badgesFor(uid) -> [{id, name, line, img}], window.badgeHTML(list) -> <img>s.
   Lab (this computer, ?lab): badgesLab('both' | 'blight' | 'glim' | 'none' | 'others' | 'clear'). */
(() => {
  const DEFS = [   // the order they stand in, left to right
    {k: 'b', id: 'blight', name: "Blight's Crest", line: 'defeated Captain Blight', src: 'assets/badges/blight.png'},
    {k: 'g', id: 'glimmerkin', name: 'Glimmerkin Keystone', line: 'finished the Glimmerkin quest', src: 'assets/badges/glimmerkin.png'},
  ];
  const PX = 16, V = typeof BUILD !== 'undefined' ? '?v=' + BUILD : '';
  const IMG = {}; for (const d of DEFS) { const i = new Image(); i.src = d.src + V; IMG[d.k] = i; }
  const isLab = () => typeof LABLOCAL !== 'undefined' && LABLOCAL;
  const LABK = 'm2lab_badges';
  let LABB = (() => { try { return JSON.parse(localStorage.getItem(LABK) || 'null') || {}; } catch (e) { return {}; } })();   // {me: {b,g}, others: {name: {b,g}}}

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
    const c = CARD[myUid()]; if (c) { if (c.g) o.g = 1; if (c.b) o.b = 1; }
    return o;
  }
  function flagsFor(uid) { if (!uid) return {}; if (uid === myUid() || uid === 'me') return mineFlags(); watch(uid); return CARD[uid] || {}; }
  const list = f => DEFS.filter(d => f && f[d.k]).map(d => ({id: d.id, name: d.name, line: d.line, img: d.src + V}));
  window.myBadges = () => list(mineFlags());
  window.badgeList = f => list(f);
  window.badgeLabFlags = n => isLab() && LABB.others ? LABB.others[n] || null : null;
  window.badgesFor = uid => list(flagsFor(uid));
  window.badgeHTML = (L, cls) => (L || []).map(b => `<img class="bdg${cls ? ' ' + cls : ''}" src="${b.img}" data-bdg="${b.id}" alt="${b.name}" draggable="false">`).join('');

  // a name over a head -> whose it is ('You' is you; another player by the name the town shows for them)
  function flagsByName(txt) {
    if (txt === 'You') return mineFlags();
    if (isLab() && LABB.others && LABB.others[txt]) return LABB.others[txt];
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
      const html = badgeHTML(badgesFor(r.dataset.u), 'plB'), had = b.querySelector('.bdgs');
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
img.bdg{width:32px;height:32px;image-rendering:pixelated;vertical-align:middle;flex:none;cursor:pointer;-webkit-user-drag:none;background:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;box-shadow:none!important;filter:none!important}
.bdgs{display:inline-flex;gap:2px;margin-right:6px;vertical-align:middle}.bdgs:empty{display:none}
.plr .pt b{display:flex;align-items:center}
.lbWho b{display:flex;align-items:center;min-height:32px}.lbWho b .bdgs{margin:0 5px 0 0}
.bdgTip{position:absolute;z-index:999;max-width:230px;padding:6px 9px 7px;background:#1a1430;color:#fff;border:2px solid #0c0919;border-radius:6px;box-shadow:0 3px 0 #0c0919;pointer-events:none;text-align:center;font:600 13px "Pixelify Sans";line-height:1.25}
.bdgTip b{display:block;color:#ffd25e;letter-spacing:.5px}.bdgTip small{display:block;font-size:11px;opacity:.85}
</style>`);

  /* ---------- the backfill: once a session, the server writes your card from your wallet ---------- */
  let asked = false;
  { const wa = walletApply; walletApply = function (w) { wa.apply(this, arguments);
      if (asked || isLab() || !w || typeof srv !== 'function') return;
      if (myUid()) watch(myUid());
      const c = CARD[myUid()] || {}, need = (((w.q && w.q.s) | 0) >= 7 && !c.g) || ((w.pq | 0) >= 14 && !c.b);
      if (need) { asked = true; srv('badges', {}).catch(() => {}); } }; }   // once a session at most, and only for someone who has finished one

  /* ---------- the lab ---------- */
  window.badgesLab = k => {
    if (!isLab()) { if (typeof toast === 'function') toast('Only in the lab on this computer'); return; }
    if (k === 'both') LABB.me = {b: 1, g: 1}; else if (k === 'blight') LABB.me = {b: 1}; else if (k === 'glim') LABB.me = {g: 1}; else if (k === 'none') LABB.me = {};
    else if (k === 'others') { LABB.others = {}; const P = (typeof PEOPLE !== 'undefined' ? PEOPLE : []).slice(1).map(p => p.n); [...P, 'mrmafia', 'lily_x', 'big_tom', 'sunnyd', 'ava_k', 'benji', 'noodle', 'the_don'].forEach((n, i) => { LABB.others[n] = [{b: 1, g: 1}, {g: 1}, {b: 1}, {}][i % 4]; }); }
    else if (k === 'clear') LABB = {};
    try { localStorage.setItem(LABK, JSON.stringify(LABB)); } catch (e) {}
    repaint(); return LABB;
  };
})();
