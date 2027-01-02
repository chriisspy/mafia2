/* ================= ORIEL'S HUT, THE ROOM (2 Jan 2027) =================
   The inside of the Mystic's hut in the Glowwood. You walk in at the hut's own door (place-wood's hut: make_wood.py, mystic_hut.py) and come out on the rug before it.
   The room in 3D: island/place-oriel.js + island/oriel.png (mafia2-art/town3d/make_int_oriel.py, which makes the ?flat picture and the walk mask too).
   Here: the place itself, its door on both sides, the jars, the cushions, and window.ORH for oriel.js (Oriel, the talk, the window). Nobody is drawn and nothing is sold here. */
(() => {
  if (typeof HALLS === 'undefined' || typeof wlDoor !== 'function') return;
  const ORIELH = 100 + HALLS.length, W_ = typeof WOOD === 'number' ? WOOD : -1, SPAWN = [112, 170, 'back'], DOOR = [604, 214], BACK = [604, 226, 'front'];
  HALLS.push({k: 'oriel', name: "Oriel's Hut", step: 'wood', door: [112, 184], spawn: SPAWN, exit: W_, spots: [], hint: ' '});
  const H = HALLS[ORIELH - 100]; window.ORIELH = ORIELH;
  const on = () => { const m = WL.me; return !!m && scene === scenes.town && m.loc === ORIELH; };
  const free = m => !WL.fading && !m.ko && !m.seat && !m.car && !m.ab && !isFly(m);

  /* ---------- the pictures: fetched behind the black door the first time ---------- */
  let art = null, ok = false;
  const getArt = () => art || (art = Promise.all([load('hall/oriel', 'assets/interiors/oriel.png'), load('hallw/oriel', 'assets/interiors/oriel-walk.png')]).then(() => { H.g = null; ok = true; }).catch(e => { art = null; throw e; }));
  DOOR_ART.oriel = {ok: () => ok, get: getArt};

  /* ---------- the jars: 15 of them, in the order shell, wing, silk, bone, spore, dust, thorn, cap, eye, fang, core, gland, skull, heart, mooneye ---------- */
  let JARS = new Array(15).fill(0);
  const day = () => { try { return Math.round((1 - Math.max(0, Math.min(1, +gameClock().night || 0))) * 4) / 4; } catch (e) { return 0; } };   /* how much of the day falls in at the door */
  const ORH = window.ORH = {loc: ORIELH, stand: [112, 91],
    /* where Oriel goes, and what there is: x, y, which way they look there, what it is. From each to the next is a straight free way */
    spots: [[112, 91, 'front', 'table'], [66, 70, 'back', 'shelf'], [49, 101, 'left', 'brew'], [84, 91, 'right', 'ball'], [156, 72, 'back', 'shelf'], [158, 98, 'right', 'charms']],
    counter: {hit: [78, 86, 147, 122], stand: [112, 130]},
    jars(a) { if (a && a.length) JARS = Array.from({length: 15}, (_, i) => a[i] ? 1 : 0); return JARS.slice(); }, on};

  /* ---------- the 3D room ---------- */
  if (window.W3D) { const SW = [[38, 70, 93, 0], [188, 70, 93, 2.1]];
    /* two small balls of light on long ropes, hung from the boughs: they move a little, as if somebody had just walked past */
    const model = () => P3.model('orhang', 9, 30, 9, (put, C) => { for (let y = 7; y < 30; y++) put(4, y, 4, C(y % 3 ? 0x84603e : 0xa88050)); for (let y = 0; y < 9; y++) for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) { const r = Math.hypot(x - 4, y - 4, z - 4); if (r > 4.3) continue; const e = Math.hypot(x - 3.6, (y - 4.4) * .75 - (z - 4) * .66), net = r > 3.6 && (y === 3 || x === 4 && z !== 4 || z === 4 && x !== 4); put(x, y, z, net ? C(0x5e4230) : C([0xffe2a0, 0xffc656, 0xffae34, 0xe08a1c, 0xb0620e][Math.min(4, e * 1.05 | 0)], 7)); } }, {pv: [4.5, 30, 4.5]});   /* it hangs by the end of its rope */
    W3D.use('oriel', {t: 'oriel', ...W3D.at2(288, 544), raw: true, room: [316, 512, 566, 748, 92], add: () => [SPAWN.slice(0, 2)], dusk: false,
      before(f) { if (!f.orh) f.orh = f.el.contentWindow.eval('HERE_'); const d = day(), k = JARS.join('') + d; if (f.ork !== k) { f.ork = k; f.orh.game(JARS.slice(), d); } },
      game(people, objs, t) { if (window.P3 && P3.on()) try { model(); for (const [x, y, h, q] of SW) { const a = Math.sin(t / 1900 + q) * .055 + Math.sin(t / 730 + q) * .012; P3.prop('orhang', x, y, h, {key: 'orh' + q, rol: a, ns: 1}); } } catch (e) {} return [people, objs]; }}); }

  /* ---------- in and out. The opening of the hut in the wood is its door (WDH: glowwood.js, wrapped here) ---------- */
  H.from = () => SPAWN;
  if (W_ >= 0 && typeof WDH !== 'undefined') { const fr = WDH.from, jy = WDH.joy, tp = WDH.tap, busy = () => typeof GWS !== 'undefined' && GWS.s;
    WDH.from = was => was === ORIELH ? BACK : fr ? fr(was) : null;
    WDH.joy = function (m, J) { if (!busy() && J.y < -.5 && Math.abs(m.x - DOOR[0]) < 13 && m.y < DOOR[1] + 3 && m.y > DOOR[1] - 34) { wlDoor(ORIELH); return true; } return jy.apply(this, arguments); };
    /* a tap on the hut walks you to its door and in */
    WDH.tap = function (e, m, x, y) { if (!busy() && !m.seat && !m.ko && Math.abs(x - DOOR[0]) < 54 - Math.max(0, 150 - y) * .3 && y > 98 && y < DOOR[1] - 8) { wlGo(m, DOOR[0], DOOR[1], () => wlDoor(ORIELH)); return true; } return tp.apply(this, arguments); }; }

  /* ---------- the two cushions, as seats of the 3D world (w3sit.js), so everybody sees you sit there ---------- */
  const SEAT = [[50, 152, 21, 'r', 62, 146], [72, 162, 21, 'b', 74, 148]].map(s => ({x: s[0], y: s[1], by: [s[4], s[5]], k: `s3_${s[0] + 288}_${s[1] + 544}_${s[2]}_${s[3]}_${s[4] + 288}_${s[5] + 544}`}));
  function sit(s) { const m = WL.me; if (!free(m)) return; if (seatTaken(m, s.k)) { wlSay('Someone is already there.'); return; } if (Math.hypot(s.by[0] - m.x, s.by[1] - m.y) < 24) wlSit(m, s.k); else wlGo(m, s.by[0], s.by[1], () => wlSit(m, s.k)); }
  H.tap = (e, m, x, y) => { if (m.seat) { wlUp(m); return true; } const c = ORH.counter.hit;
    if (x > c[0] && x < c[2] && y > c[1] && y < c[3]) { if (window.ORIEL && ORIEL.go) ORIEL.go(); else wlGo(m, ...ORH.counter.stand); return true; }
    if (window.W3D && !W3D.dead) for (const s of SEAT) if (Math.hypot(s.x - x, (s.y - y) * 1.1) < 11) { sit(s); return true; }
    return false; };
})();
