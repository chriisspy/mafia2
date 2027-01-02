/* WHO IS TALKING (29 Dec 2026, Chris: "the dialogue boxes are confusing on whos talking. we need indicators or the character's face in the dialogue box but make it looks nice.
   make it a different colour for each person too"). Every talk box shows the speaker's face, in the speaker's own colour. You are always on the right, everybody else on the left.
   A line nobody says (a sign, a letter, a film's narrator) keeps the plain gold box, with no face.
   The faces: assets/ui/faces.png, 28 x 26 each, in the order of this list (tools/make_faces.py, which also copies this file to island/talkface.js: the 3D places use the very same one).
   Your own face is not on the sheet: it is cut from the outfit you have on. */
window.TALKF = (() => {
  const P = {
    /* the town */ mabel: '#f0685c', gus: '#58b368', wren: '#ff9440', otis: '#b57ae6', nell: '#a6cf4e', barnaby: '#5a8cf0',
    /* the South and the market */ pia: '#ff5c52', bram: '#f4c542', odette: '#ea4c9a', hank: '#c98d5e', saffi: '#ff8420', vesper: '#a274ff', jory: '#b3a888', edna: '#cfa8f0', dale: '#e0564a', ruth: '#2fb8b0', toby: '#4fae7a',
    /* the Armory */ willa: '#9cc25a', aldous: '#a9bcd6', /* the Glowwood */ oriel: '#b583e6',
    /* the Tavern */ barkeep: '#e09452', cole: '#78a0ac', walt: '#cc5f74', silas: '#ec4048', finn: '#84bcec',
    /* Parkville */ agent: '#22b8a2', worker: '#b06f98', student: '#ffd035', gardener: '#74c855', jogger: '#ff6b52', dad: '#45aefc', grandpa: '#cf4860', nora: '#e6ac48', omar: '#ff9a30', kim: '#ff86c4', ava: '#5aa4ff', mad: '#b9d24a', tidy: '#98e4b6', june: '#ffcf5c', joe: '#ffc61e', smith: '#d07c48',
    /* the mine */ pip: '#8fdcff', pipw: '#8fdcff', quarter: '#d9a05c', cook: '#ff9f6e', oldminer: '#e8b830', hoarder: '#ffd83c',
    /* the forest */ king: '#62ecdc',
    /* the sea */ blight: '#4aa3b4', rot: '#b45cff', mon: '#d23cff', pqs1: '#f0776a', pqs2: '#f04450', pqs3: '#ffd864', sm_isla: '#e6386c', sm_burly: '#e8604e', sm_hood: '#86a88c', sm_barkeep: '#ff7452', pete: '#8f9cd8', koral: '#8ce07a', crabking: '#58d8c4', crabrot: '#58d8c4',
    capt: '#48d6c4', deck: '#6ce0b4', nav: '#78d0e8', bosun: '#9ceedd',
    /* the graveyard */ digger: '#c0733c', postman: '#c4ccd8', lily: '#ffb0d0', bride: '#f0e4ff', miner: '#9cc0dc', driver: '#8ea4c8', oldwoman: '#e0c4e8', fisherman: '#e0dc94', schoolboy: '#c8b09c', nurse: '#c4d8f4', baker: '#e4ecf4', farmer: '#d4d8a0',
    me: '#f6f3ff'}, KEYS = Object.keys(P).filter(k => k !== 'me'), W = 28, H = 26, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
    url = p => p + '?v=' + (typeof av === 'function' ? av(p) : typeof VER_ !== 'undefined' ? VER_ : 1);
  let sheet = null, plate = null; { const a = new Image(), b = new Image(); a.onload = () => { sheet = a; }; b.onload = () => { plate = b; }; a.src = url('assets/ui/faces.png'); b.src = url('assets/ui/plate-gold-2.png'); }
  /* THE NAME, small, over the words, in the colour of the frame (29 Dec 2026, his ask: "have the peoples names above what they're saying small ... if the name is unknown make it ???").
     Only a name the game has given you. Nobody has told you who the neighbours or the lake man are, so they are ??? */
  const N = {mabel: 'Mabel', gus: 'Gus', wren: 'Wren', otis: 'Mayor Otis', nell: 'Nell', barnaby: 'Barnaby', pia: 'Pia', bram: 'Bram', odette: 'Odette', hank: 'Hank', saffi: 'Saffi', vesper: 'Vesper', jory: 'Jory', edna: 'Edna', dale: 'Dale', ruth: 'Ruth', toby: 'Toby',
    barkeep: 'Rudd', cole: 'Cole', walt: 'Walt', silas: 'Silas', finn: 'Finn', agent: 'Estate Agent', nora: 'Nora', omar: 'Omar', kim: 'Kim', ava: 'Ava', joe: 'Joe', june: 'June', smith: 'Blacksmith', dealer: 'Dealer', pip: 'Pip', pipw: 'Pip', quarter: 'Hesta', cook: 'Otto', oldminer: 'Dunstan', hoarder: 'Gold Hoarder',
    king: 'King Olloran', blight: 'Captain Blight', rot: 'Captain Blight', mon: 'Captain Blight', sm_isla: 'Captain Isla', pete: 'Pete', koral: 'Prince Koral', crabking: 'Crab King', crabrot: 'Crab King', capt: 'Captain Hale', deck: 'Tom', nav: 'Ellis', bosun: 'Bram', digger: 'Gravedigger', postman: 'Postman', lily: 'Lily', bride: 'The Bride', miner: 'The Miner', willa: 'Willa', aldous: 'Aldous', oriel: 'Oriel'},
    /* what they say before they have told you who they are (how the line starts) */
    HUSH = {pip: ['Oh! A big one!'], blight: ['Well, well! A visitor!', 'Lovely evening for it!'], king: ['So. The old doors', 'Come closer, tall one'], capt: ['...Another one.', 'Then the bottles', 'Every ship on this reef', 'Blight\u2019s bottles.'], quarter: ['You made it to fifteen.'], cook: ['Come in, come in.'], oldminer: ['Sit down before'], hoarder: ['Who is in my GOLD'], koral: ['Do not worry young one'], willa: ['Mind the shavings.'], aldous: ['Do not touch the plate.'], oriel: ['You brought something in with you.']};
  const mine = () => { try { return (typeof INGAME !== 'undefined' && INGAME ? INGAME.name() : typeof WL !== 'undefined' && WL.me && typeof wlName === 'function' ? wlName(WL.me) : '') || 'You'; } catch (e) { return 'You'; } };
  const nameOf = (key, txt) => key === 'me' ? mine() : N[key] && !(txt && (HUSH[key] || []).some(h => txt.startsWith(h))) ? N[key] : '???';
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => 'rgb(' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k)) + ')';
  /* the box in somebody's colour: the same plate, its one flat line painted over */
  const PL = {}; function box(c) { if (PL[c]) return PL[c]; if (!plate) return null; const k = cv(plate.width, plate.height), x = k.getContext('2d'); x.drawImage(plate, 0, 0); const D = x.getImageData(0, 0, k.width, k.height), d = D.data, q = rgb(c);
    for (let i = 0; i < d.length; i += 4) if (d[i] === 240 && d[i + 1] === 180 && d[i + 2] === 52) { d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } x.putImageData(D, 0, 0); return PL[c] = k.toDataURL(); }
  /* head and shoulders out of a whole person: from the top of the head down, the head in the middle (tools/make_faces.py does the same) */
  function bust(src) { const w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data; let t = 0; find: for (; t < h; t++) for (let x = 0; x < w; x++) if (d[(t * w + x) * 4 + 3] > 99) break find;
    let a = w, b = 0; for (let y = t; y < Math.min(h, t + 18); y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 99) { a = Math.min(a, x); b = Math.max(b, x); }
    const c = cv(W, H); c.getContext('2d').drawImage(src, Math.round((a + b + 1) / 2 - W / 2), t - 2, W, H, 0, 0, W, H); return c; }
  /* the picture in its frame: 32 x 30, corners cut, one flat colour behind. who: a name in the list, or {key, img: a whole person} */
  function chip(who) { const key = typeof who === 'string' ? who : who.key, i = KEYS.indexOf(key); let f = null; try { f = who.img ? bust(who.img) : null; } catch (e) {} if (!f && !(sheet && i >= 0)) return null;
    const col = P[key] || P.me, c = cv(W + 4, H + 4), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(1, 0, W + 2, H + 4); x.fillRect(0, 1, W + 4, H + 2); x.fillStyle = mix(col, '#130e26', .62); x.fillRect(2, 2, W, H);
    if (f) x.drawImage(f, 2, 2); else x.drawImage(sheet, i % 10 * W, (i / 10 | 0) * H, W, H, 2, 2, W, H); return c; }
  /* fills el with a box for this speaker and gives back the place its words go; null when nobody (or nobody we know) is talking */
  function make(el, who, txt) { if (!who) return null; const c = chip(who); if (!c) return null; const key = typeof who === 'string' ? who : who.key, col = P[key] || P.me, s = document.createElement('span'), w = document.createElement('em'), t = document.createElement('div'), n = document.createElement('b'), u = box(col);
    s.className = 'tkf' + (key === 'me' ? ' tkme' : ''); if (u) s.style.setProperty('border-image-source', `url(${u})`, 'important'); w.className = 'tkw'; t.className = 'tkt'; n.className = 'tkn'; n.textContent = nameOf(key, txt); n.style.color = col; t.append(n, w); s.append(c, t); el.textContent = ''; el.appendChild(s); return w; }
  const st = document.createElement('style'); st.textContent = `#talkCap#talkCap#talkCap span.tkf{display:inline-flex;align-items:center;gap:11px;width:min(480px,100%);max-width:100%;box-sizing:border-box;text-align:left;font-size:21px;line-height:1.18;padding:5px 9px 7px 6px}#talkCap#talkCap#talkCap span.tkme{flex-direction:row-reverse;padding:5px 6px 7px 11px}
#talkCap .tkf canvas{flex:none;width:64px;height:60px;image-rendering:pixelated}#talkCap .tkt{flex:1;min-width:0}#talkCap .tkn{display:block;font-size:14px;font-weight:600;line-height:1;letter-spacing:.5px;margin:1px 0 3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#talkCap .tkw{display:block;font-style:normal;overflow-wrap:break-word}`; document.head.appendChild(st);
  return {make, chip, nameOf, names: N, col: P, keys: KEYS};
})();
