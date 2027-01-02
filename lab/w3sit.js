/* ================= SITTING ON THE 3D WORLD'S OWN BENCHES (23 Dec 2026) =================
   Chris: "hit another snag on the bench. why cant i sit on it when walking up to it?"
   Every bench out of doors (the town, the South, the lake's logs, stools and jetty): walk up to it and the round button comes, or tap it. The stick or a tap gets you up again.
   A seat's name says all there is to know, so everybody else's game can show you on it: s3_<x>_<z>_<how high>_<which way you look>_<x and z of where you get up>, in the 3D world's own dots. */
if (window.W3D) (() => {
  const P = W3D.places, KEY = /^s3_(-?\d+)_(-?\d+)_(\d+)_([fblr])_(-?\d+)_(-?\d+)$/, DIR = {f: 'front', b: 'back', l: 'left', r: 'right'};
  const own = l => l === -1 || l >= 100 && ['south', 'lake'].includes(hallOf(l).k);
  const live = () => { const m = WL.me; if (!m || W3D.dead || scene !== scenes.town || !own(m.loc) || !P[m.loc]) return null; const f = W3D.F[P[m.loc].t]; return f && f.ok && f.H && f.H.seat ? f.H : null; };
  const free = m => !WL.fading && !m.ko && !m.seat && !m.car && !m.ab && !isFly(m) && !(typeof FISH !== 'undefined' && FISH.on);
  W3D.seatKey = k => { const q = KEY.exec(k || ''); return q ? {at: [+q[1], +q[2]], top: +q[3], dir: DIR[q[4]], by: [+q[5], +q[6]]} : null; };
  const name = s => ['s3', Math.round(s.x), Math.round(s.z), Math.round(s.top), s.fx < 0 ? 'l' : s.fx > 0 ? 'r' : s.fz < 0 ? 'b' : 'f', Math.round(s.by[0]), Math.round(s.by[1])].join('_');
  /* the bench south of the square is the townsfolk's too: that one stays theirs to share (npcs.js) */
  const shared = (m, s) => { if (m.loc !== -1 || !window.npcDbg || !window.benchTap) return false; const q = P[-1].from(s.x, s.z), b = npcDbg.BENCH.find(b => Math.abs(q[0] - b[0] - 22) < 30 && Math.abs(q[1] - b[1] - 18) < 22); return b ? benchTap(m, Math.max(b[0], Math.min(b[0] + 43, q[0])), b[1] + 10) : false; };
  function sit(s) { const m = WL.me; if (!s || !free(m)) return false; if (shared(m, s)) return true; const k = name(s); if (seatTaken(m, k)) { wlSay('Someone is already there.'); return true; }
    const g = P[m.loc].from(...s.by); if (Math.hypot(g[0] - m.x, g[1] - m.y) < 26) wlSit(m, k); else wlGo(m, g[0], g[1], () => wlSit(m, k)); return true; }
  const tapped = (m, x, y) => { const H = live(); if (!H || !free(m)) return false; const q = P[m.loc].to(x, y); return sit(H.seatAt(q[0], q[1])); };
  { const b0 = window.benchTap; window.benchTap = function (m, x, y) { return b0 && b0.apply(this, arguments) || tapped(m, x, y); }; }
  for (const H of HALLS) if (H.k === 'south' || H.k === 'lake') { const t0 = H.tap; H.tap = function (e, m, x, y) { if (m.seat && KEY.test(m.seat.k)) { wlUp(m); return true; } return tapped(m, x, y) || t0.apply(this, arguments); }; }
  /* the button */
  if (window.M2_ICONS) M2_ICONS.sit = ['..KK......', '.KOOK.....', '.KOOK.....', '.KOOK.....', '.KOOKKKKK.', '.KOOOOOOOK', '.KYYYYYYYK', '.KKKKKKKK.', '.KoK..KoK.', '.KKK..KKK.'];
  const btn = rndBtn('sitBtn', 'sit', 'Sit'); let S = null, at = 0; btn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (S && sit(S)) btn.classList.remove('on'); });
  const fr = scenes.town.frame; scenes.town.frame = function () { const r = fr.apply(this, arguments); try { const now = performance.now(); if (now - at > 120) { at = now; const H = live(), m = WL.me, bus = document.getElementById('busBtn'); S = H && free(m) && !document.querySelector('.modal.on') ? H.seat() : null; if (S && (seatTaken(m, name(S)) || bus && bus.classList.contains('on') || window.GHOSTB && GHOSTB.due(m))) S = null;   /* (one hand at a time: a bus at its stop comes before the bench beside it, 2 Jan 2027) */
   
    btn.classList.toggle('on', !!S); if (S) { const pb = $('#punchBtn'), v = pb.style.getPropertyValue('--pb'); if (v && !btn.style.getPropertyValue('--pb')) btn.style.setProperty('--pb', v); if (getComputedStyle(pb).display !== 'none') { const b = parseFloat(getComputedStyle(pb).bottom); if (b === b) btn.style.bottom = (b + 94 + (bus && bus.classList.contains('on') ? 94 : 0)) + 'px'; }
      else if (bus && bus.classList.contains('on')) { const q = parseFloat(getComputedStyle(bus).bottom); if (q === q) btn.style.bottom = (q + 94) + 'px'; } else btn.style.bottom = ''; } } } catch (e) {} return r; };
})();
