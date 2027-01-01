/* THE ARMORY IN 3D (31 Dec 2026): what hangs in the room (island/prarms.js makes the models, mafia2-art/town3d/make_int_armory.py the room). Aldous's five swords in the rack, Willa's four bows on
   their pegs, the three suits on the stands: yours in their own colours, what you do not have yet dark, the very next one glints. Which is which: ARMS.wall() (arms.js); without it all are dark and
   the first of each glints. The daylight in the bowyer's two windows goes with the game's clock. The training yard outside is yard.js. */
(() => {
  if (!window.W3D || typeof SMITHY === 'undefined') return; const P = W3D.places[SMITHY]; if (!P || !P.game) return;
  /* where each hangs: x, y of the room, how high */
  const AT = {sword: [173, 182, 191, 200, 208].map(x => [x, 79, 49]), bow: [66, 86, 106, 126].map(x => [x + 3, 80, 55]), armour: [248, 268, 288].map(x => [x + .5, 99.5, 30])},
    M = {sword: 'awsw', bow: 'awbw', armour: 'awarm'}, DARK = [26, 18, 34, .74], GLOW = {'sword3': [232, 102, 42], 'sword4': [143, 214, 255], 'sword5': [130, 240, 150], 'bow3': [143, 214, 255], 'bow4': [255, 226, 120], 'armour3': [143, 214, 255]};
  const list = () => { try { if (window.ARMS && ARMS.wall) return ARMS.wall(); } catch (e) {} return Object.keys(AT).flatMap(k => AT[k].map((_, i) => ({kind: k, tier: i + 1, own: false, next: i === 0}))); };
  const sky = () => { try { const c = gameClock(); return c.night ? 0 : c.k == null ? 1 : c.k; } catch (e) { return 1; } };
  let tw = 0;
  function hang(t) { const L = list();
    for (const q of L) { const a = AT[q.kind] && AT[q.kind][q.tier - 1]; if (!a) continue; const id = q.kind + q.tier;
      P3.prop(M[q.kind] + q.tier, a[0], a[1], a[2], {abs: 1, key: id, tint: q.own ? null : q.next ? [26, 18, 34, .5 + .12 * Math.sin(t / 420)] : DARK});
      if (q.next && t > tw && Math.random() < .5) { tw = t + 260; const h = q.kind === 'sword' ? [2, -22 + Math.random() * 30] : q.kind === 'bow' ? [-7 + Math.random() * 6, -14 + Math.random() * 28] : [-6 + Math.random() * 12, 2 + Math.random() * 14];
        P3.part(a[0] + h[0], a[1] + (q.kind === 'armour' ? 6 : 3), a[2] + h[1], {abs: 1, vy: 1.5, l: .5, f: .25, s: Math.random() < .35 ? 2 : 1, em: 1, c: GLOW[id] && Math.random() < .5 ? GLOW[id] : [255, 246, 200]}); } }
    if (sky() > .3) for (const [z, k] of [[113, 'a'], [177, 'b']]) P3.prop('armwin', 6.6, z, 44, {abs: 1, key: 'win' + k, ns: 1}); }
  const g = P.game; P.game = function (people, objs, t) { try { if (window.P3 && P3.on()) hang(t); } catch (e) { console.warn('armory', e); } return g.call(this, people, objs, t); };
})();
