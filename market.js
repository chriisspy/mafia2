/* ================= THE MARKET + COSMETICS =================
   THE MARKET (11 Dec 2026, his ask: "Market overhaul: run by NPCs. They sell different things, some good deals some normal priced",
   "some may sell crystals for 2500 coins"): six keepers run stalls in the South's market square. What each one sells today, and for
   how much, is in functions/npcshop.js: this phone and the server both run that file, and the server alone takes the coins
   (functions/market.js, op npcBuy). The keepers themselves, and the people walking about, are in marketfolk.js.
   THE OLD PLAYER STALLS are gone (his rule: "Existing player-opened stores must be REFUNDED into the players' inventories. If a
   player has no room, they get to pick what to keep and what to drop."): the first phone in a world that still has some asks the
   server to close them (mkSweep). What came back shows once (wallet.mnote); what did not fit waits in wallet.mref, to take or drop.
   Outside a world (practice town, the local test lab before the server is deployed) buying runs on this phone only.
   COSMETICS: things you draw on the mannequin in the maker (prop.js) and wear over any outfit. */

const MK = {stalls: {}, reqs: {}, wid: null, refs: [], me: {maker: 0, cos: {}, mreq: null, mref: [], mnote: null, nk: '', nb: {}}, plot: null, swept: {}, stock: null, day: ''};
const STALL_PRICE = 2500, MAKER_PRICE = 7500;
const mkWid = () => NET.on && NET.world && NET.code ? String(NET.code).replace(/^w:/, '') : null;
const mkLocalOk = () => !mkWid();   // no world: this phone only

function marketLoad() {
  const L = (k, src) => load(k, src).catch(() => {});
  return Promise.all([addScript('functions/npcshop.js').catch(() => {}), ...['front', 'right', 'back'].map(d => L('man/' + d, `assets/maker/man-${d}.png`))]).then(() => { manTops(); setInterval(mkWatch, 1000); mkWatch(); });
}
// today's stock (the same sum the server does)
function mkStock() { const d = dayKey(); if (MK.day !== d || !MK.stock) { if (typeof NPCSHOP === 'undefined') return {}; MK.day = d;
  MK.stock = NPCSHOP.stock(d, id => { const x = typeof DECOR !== 'undefined' && DECOR.by[id]; return x && !x.quest ? x.price : 0; }); } return MK.stock; }
/* (11 Dec, his ask) the stalls close when it gets dark and open at 10:00 (the game clock, daynight.js; the server checks the same) */
window.marketClosed = () => { try { const c = gameClock(); return c.f < 10 / 24 || c.f >= .8; } catch (e) { return false; } };
const MK_SHUT = 'The Market will open at 10:00 tomorrow';
const mkKeeper = i => (typeof NPCSHOP !== 'undefined' && NPCSHOP.STALLS[i]) || null;

/* ---------- the old stalls of this world: closed and refunded, once ---------- */
function mkWatch() {
  const wid = mkWid(); if (wid === MK.wid) return;
  for (const [r, f] of MK.refs) r.off('value', f); MK.refs = []; MK.wid = wid; MK.stalls = {}; MK.reqs = {};
  if (!wid) return;
  const on = (path, fn) => { const r = NET.db.ref('worlds/' + wid + '/' + path), f = s => fn(s.val() || {}); r.on('value', f, () => {}); MK.refs.push([r, f]); };
  const sweep = () => { if (MK.swept[wid] || !(Object.keys(MK.stalls).length || Object.keys(MK.reqs).length)) return; MK.swept[wid] = 1; srv('mkSweep', {wid}).catch(() => {}); };   // (an older server says "Unknown action": nothing happens)
  on('market', v => { MK.stalls = v; sweep(); });
  on('mreq', v => { MK.reqs = v; sweep(); });
}
function mkPaintIfOpen() { if ($('#mkModal').classList.contains('on')) mkPaint(); }

async function mkOp(op, d) {
  const local = () => { if (op === 'makerUnlock') { if (coins < MAKER_PRICE) throw new Error('Not enough coins.'); coins -= MAKER_PRICE; paintCoins(); MK.me.maker = 1; return {}; }
    if (op === 'npcBuy') { const it = (mkStock()[d.plot] || []).find(x => x.k === String(d.k)); if (!it) throw new Error('That is gone for today.'); const key = d.plot + ':' + it.k;
      if ((MK.me.nb[key] | 0) + 1 > it.lim) throw new Error('That is all for today.'); if (coins < it.price) throw new Error('Not enough coins.'); coins -= it.price; paintCoins(); MK.me.nb[key] = (MK.me.nb[key] | 0) + 1; return {got: it.n, paid: it.price}; }
    throw new Error('Not here.'); };
  if (!(NET.uid && WALLET.ok)) { const r = local(); mkPaintIfOpen(); return r; }
  try { return await srv(op, {wid: mkWid(), ...(d || {})}); }
  catch (e) { if (/Unknown action/i.test(e.message) && typeof LABLOCAL !== 'undefined' && LABLOCAL) { const r = local(); mkPaintIfOpen(); return r; } throw e; }
}

/* ---------- what you own (from the wallet) ---------- */
{ const _wa = walletApply; walletApply = function (w) { _wa(w); const M = MK.me; M.maker = w.maker | 0; M.cos = w.cos || {}; M.mreq = w.mreq || null; M.mref = Array.isArray(w.mref) ? w.mref : []; M.mnote = w.mnote || null;
  const d = w.day || {}; if (d.nk === dayKey()) { M.nk = d.nk; M.nb = d.nb || {}; } else if (M.nk !== dayKey()) { M.nk = dayKey(); M.nb = {}; }
  for (const id of Object.keys(M.cos)) cosNeed(id); mkPaintIfOpen(); mkRefShow(); if (typeof designsLoad === 'function') designsLoad(); }; }

/* ---------- drawing on the stalls: the keeper's awning colour, a name plate, what is for sale ---------- */
window.marketCol = i => { const s = mkKeeper(i); return s ? s.col : i % 3; };
function marketStallDraw(i, x, y) { if (window.W3D && W3D.on) return;   /* (23 Dec, his ask) no name plates in the 3D world */
  const s = mkKeeper(i); if (!s) return;
  const nm = marketClosed() ? 'CLOSED' : s.name.slice(0, 12), w = nm.length * 4 + 3, px = X(x + 24) - Math.floor(w / 2), py = Y(y + 40);
  lx.fillStyle = '#1a1430'; lx.fillRect(px - 1, py - 1, w + 2, 9); lx.fillStyle = '#fff6df'; lx.fillRect(px, py, w, 7); lx.fillStyle = '#1a1430'; pxText(lx, nm, px + 2, py + 1);
}
const THUMB = {};
function mkThumb(it) {
  if (it.t === 'dec') { decorNeed && decorNeed(it.id); return IMG['decor/' + it.id] || null; }
  if (it.t === 'gold') return typeof GOLD_ICON !== 'undefined' ? GOLD_ICON : null;
  if (it.t === 'cry') return typeof CRY_ICON !== 'undefined' ? CRY_ICON : null;
  if (it.t === 'bait') return typeof BAIT_ICON !== 'undefined' ? BAIT_ICON : null;
  if (it.t === 'wood') return typeof itemArt === 'function' ? itemArt('wood') : null;
  if (it.t === 'stone') return THUMB.stone || (THUMB.stone = pxIcon(['..KKKKK...', '.KLLLMMK..', 'KLLMMMMMK.', 'KLMMMMMMDK', 'KMMMMMMDDK', 'KMMMMDDDDK', '.KDDDDDDK.', '..KKKKKK..'], {K: '#181425', L: '#c0cbdc', M: '#8b9bb4', D: '#5a6988'}));
  if (it.t === 'skin') { const set = SP[it.id]; return set && set.front && set.front.frames ? set.front.frames[0][0] : null; }
  if (it.t === 'fish') { const k = (it.f && it.f[0]) | 0; if (!THUMB['f' + k] && IMG['fish/sheet']) { const c = mk(48, 32); c.getContext('2d').drawImage(IMG['fish/sheet'], k * 48, 0, 48, 32, 0, 0, 48, 32); THUMB['f' + k] = c; } return THUMB['f' + k] || null; }
  if (it.t === 'mk') { const C = COS[it.id]; if (C) return C.front; cosNeed(it.id); decorNeed && decorNeed(it.id); return IMG['decor/' + it.id] || null; }
  return null;
}
const mkName = it => it.t === 'gold' ? (it.n > 1 ? it.n + ' gold chunks' : it.q > 1 ? it.q + ' gold chunks' : 'Gold chunk') : it.t === 'cry' ? 'Crystal' : it.t === 'bait' ? it.n + ' bait' : it.t === 'wood' ? it.n + ' wood' : it.t === 'stone' ? it.n + ' stone'
  : it.t === 'fish' ? ((typeof FISHES !== 'undefined' && FISHES[it.f[0]] && FISHES[it.f[0]].name) || 'Fish') + (it.f[1] ? ` · ${it.f[1]} cm` : '')
  : it.t === 'skin' ? ((SKINS.find(s => s.id === it.id) || {}).name || 'Outfit') : it.t === 'mk' ? ((COS[it.id] && COS[it.id].name) || (DESIGNS[it.id] && DESIGNS[it.id].name) || 'Design')
  : ((typeof DECOR !== 'undefined' && DECOR.by[it.id] && DECOR.by[it.id].name) || (DESIGNS[it.id] && DESIGNS[it.id].name) || 'Decoration');
const thumbHtml = (it, px) => { const im = mkThumb(it); if (!im) return `<span class="mkPic"></span>`; const c = mk(px, px), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const sc = Math.max(1, Math.floor(px / Math.max(im.width, im.height))), w = im.width * sc, h = im.height * sc; g.drawImage(im, Math.floor((px - w) / 2), Math.floor((px - h) / 2), w, h); return `<img class="mkPic" src="${c.toDataURL()}" alt="">`; };

/* ---------- the window ---------- */
document.querySelector('#townHud').insertAdjacentHTML('beforeend', `<div class="modal" id="mkModal"><canvas id="mkScene"></canvas>
  <div id="mkTop"><span class="wal"><i data-ic="coin" data-c="solo"></i><span class="coinN">0</span></span><button class="btn" id="mkX"><i data-ic="cross" data-c="solo"></i></button></div>
  <div id="mkFoot"><div id="mkInfo"></div><div class="small bad" id="mkMsg"></div></div></div>
<div class="modal big panel" id="mkRef"><div class="mhead"><b>YOUR STALL CLOSED</b><button class="btn" id="mkRefX"><i data-ic="cross" data-c="solo"></i></button></div><div id="mkRefBody"></div><div class="small bad" id="mkRefMsg"></div></div>`);
document.querySelectorAll('#mkModal [data-ic], #mkRef [data-ic]').forEach(e => { e.outerHTML = ic(e.dataset.ic, +(e.dataset.s || 2), e.dataset.c); });
document.head.insertAdjacentHTML('beforeend', `<style>
#mkModal{left:0;right:0;top:0;bottom:0;padding:0;margin:0;border:0;border-radius:0;background:#1a1430;box-shadow:none;overflow:hidden;z-index:40;text-align:left}
#mkTop{position:absolute;left:28px;right:28px;top:96px;display:flex;align-items:center;justify-content:space-between;font-size:22px}#mkTop .wal{display:flex;align-items:center;gap:5px;color:#fff6cf;text-shadow:0 2px 0 #0f0b1e}
#mkFoot{position:absolute;left:14px;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;color:#fff}
#mkRef{text-align:left}#mkRefBody{display:flex;flex-direction:column;gap:9px}#mkMsg:empty,#mkRefMsg:empty{display:none}#mkMsg,#mkRefMsg{color:#c0392b;margin-top:8px}
.mkSub{font:700 14px "Pixelify Sans";opacity:.75}
.mkGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:7px}
.mkCard{background:#fff6df;border:3px solid #1a1430;border-radius:5px;padding:6px 4px;text-align:center;font:600 13px "Pixelify Sans";display:flex;flex-direction:column;align-items:center;gap:3px}
.mkCard.sold .mkPic,.mkCard.sold b,.mkCard.sold em{opacity:.45}.mkSold{font:700 13px "Pixelify Sans";letter-spacing:1px;color:#fff;background:#b3261e;border:2px solid #1a1430;border-radius:4px;padding:2px 7px 3px}.mkCard b{font-size:14px}.mkCard em{font-style:normal;display:flex;align-items:center;gap:3px}
.mkCard s{opacity:.55;font-size:12px}.mkDeal{font:700 12px "Pixelify Sans";letter-spacing:1px;color:#1a1430;background:#ffd25e;border:2px solid #1a1430;border-radius:4px;padding:1px 6px 2px}
.mkCard .btn{height:30px;padding:0 12px 3px;font-size:14px}#mkRef .mkGrid{grid-template-columns:repeat(auto-fill,minmax(138px,1fr))}#mkRef .mkCard .mkRow{gap:5px}#mkRef .mkCard .btn{padding:0 8px 3px;min-width:0}
.mkPic{width:40px;height:40px;image-rendering:pixelated;display:block}.mkRow{display:flex;gap:8px;align-items:center}.mkRow>*{flex:1}
#mkModal,#mkModal *{pointer-events:auto}#mkScene{position:absolute;left:0;top:0;display:block;image-rendering:pixelated;cursor:pointer;touch-action:manipulation}#mkInfo{display:flex;flex-direction:column;gap:10px}
.mkLine{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mkNm{font:700 21px "Pixelify Sans";flex:1;min-width:0}.mkPr{display:flex;align-items:center;gap:5px;font:700 19px "Pixelify Sans"}.mkPr s{opacity:.5;font-size:15px}.mkOut{text-align:center;padding:6px 0}#mkBuy{height:46px;font-size:19px}
.mkReq{background:#fff6df;border:3px solid #1a1430;border-radius:5px;padding:8px}
</style>`);
$('#mkX').onclick = () => { $('#mkModal').classList.remove('on'); clearInterval(MK.tick); sfx('close'); };
$('#mkScene').onclick = e => { const c = e.currentTarget, r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.width, k = (MK.hit || []).findIndex(h => x >= h[0] && x < h[1]); if (k >= 0 && k !== MK.sel) { MK.sel = k; sfx('click'); mkPaint(); } };
const esc2 = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const coinHtml = n => `${ic('coin', 2)} ${Number(n).toLocaleString()}`;

/* THE SHOP IS A CLOSE-UP OF THE STALL, THE WHOLE SCREEN (11 Dec, his notes: "a close up/new scene of the character behind the stall",
   then "i dont want it to be in a panel i want it to be a close up scene like im looking at the stall owner in the middle and their
   items are under"): the awning across the top, the stall's sign, the keeper in the middle behind the bench, today's things laid out
   on the bench under them with a price tag each. Tap a thing to pick it; its name, price and Buy are at the bottom.
   One pixel grid: the scene is drawn small and shown S times bigger. */
const MK_AWN = [['#e4544f', '#b53a3a'], ['#4a7bd0', '#34589c'], ['#5fc46f', '#3f9550']];
function mkScene() {
  const c = $('#mkScene'); if (!c || !c.width) return; const i = MK.plot, s = mkKeeper(i); if (!s) return;
  const W = c.width, H = c.height, g = c.getContext('2d'), K = '#1a1430', now = performance.now(), items = mkStock()[i] || [], n = Math.max(1, items.length); g.imageSmoothingEnabled = false;
  const CT = Math.round(H * .4), BF = H - MK.foot - 8, IY = Math.min(CT + 58, BF - 29), sw = Math.min(64, (W - 16) / n), X0 = (W - sw * n) / 2, mid = Math.floor(W / 2);   // (31 Dec: sideways the goods stand together in front of the keeper, not spread over the whole bench)
  // the cloth at the back of the stall, darker under the awning
  g.fillStyle = '#2a2450'; g.fillRect(0, 0, W, H); g.fillStyle = '#322b5c'; for (let x = 6; x < W; x += 14) g.fillRect(x, 0, 7, CT);
  g.fillStyle = '#211c40'; g.fillRect(0, 20, W, 6); g.fillStyle = '#262048'; g.fillRect(0, 26, W, 2);
  // the stall's sign, hanging
  { const nm = s.name, w = nm.length * 4 + 7, x = mid - Math.floor(w / 2), y = 32; g.fillStyle = K; g.fillRect(x + 4, 20, 1, 12); g.fillRect(x + w - 5, 20, 1, 12); g.fillRect(x - 1, y - 1, w + 2, 13);
    g.fillStyle = '#d9a05c'; g.fillRect(x, y, w, 11); g.fillStyle = '#efbf7c'; g.fillRect(x, y, w, 1); g.fillStyle = '#b9793f'; g.fillRect(x, y + 10, w, 1); g.fillStyle = K; pxText(g, nm, x + 4, y + 2); }
  // the keeper in the middle, breathing
  const set = SP['npc_' + s.id], im = set && set.front && set.front.frames ? set.front.frames[0][0] : null;
  if (im) g.drawImage(im, mid - Math.floor(im.width / 2), CT + 7 - im.height - (Math.floor(now / 700) % 2));
  // the bench, seen from above like everything in the game: its top, then its front edge
  g.fillStyle = K; g.fillRect(0, CT - 1, W, BF - CT + 9); g.fillStyle = '#d9a05c'; g.fillRect(0, CT, W, BF - CT); g.fillStyle = '#efbf7c'; g.fillRect(0, CT, W, 1);
  g.fillStyle = '#c58b4b'; for (let y = CT + 10; y < BF; y += 11) g.fillRect(0, y, W, 1); g.fillStyle = '#c58b4b'; for (let y = CT, r = 0; y < BF; y += 11, r++) for (let x = (r % 2 ? 22 : 48); x < W; x += 56) g.fillRect(x, y + 1, 1, Math.min(9, BF - y - 1));
  g.fillStyle = '#8f5730'; g.fillRect(0, BF, W, 7); g.fillStyle = '#a56a3b'; g.fillRect(0, BF, W, 1); g.fillStyle = '#6f4024'; g.fillRect(0, BF + 6, W, 1);
  g.fillStyle = K; g.fillRect(0, BF + 8, W, H);
  // today's things on it, and their price tags
  MK.hit = [];
  items.forEach((it, k) => { const cx = Math.round(X0 + (k + .5) * sw), pic = mkThumb(it), sold = it.lim - (MK.me.nb[i + ':' + it.k] | 0) < 1, on = MK.sel === k;
    MK.hit.push([X0 + k * sw, X0 + (k + 1) * sw]);
    if (on) { const bx = Math.round(X0 + k * sw) + 1, by = CT + 12, bw = Math.round(sw) - 2, bh = IY - CT + (it.was ? 15 : 4); g.fillStyle = K; g.fillRect(bx - 1, by, bw + 2, bh); g.fillRect(bx, by - 1, bw, bh + 2);   /* the picked one: a lighter box with a dark stroke round it (his ask) */
      g.fillStyle = '#fff6df'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#e8b56e'; g.fillRect(bx + 1, by + 1, bw - 2, bh - 2); }
    if (pic && pic.width) { const sc = Math.min(1, 40 / pic.height, (sw - 4) / pic.width) * (pic.height < 14 && pic.width < 14 ? 2 : 1), w = Math.max(1, Math.round(pic.width * sc)), h = Math.max(1, Math.round(pic.height * sc));
      g.fillStyle = 'rgba(26,20,48,.3)'; g.fillRect(cx - Math.floor(w / 2) + 1, IY - 1, w - 2, 2); g.fillRect(cx - Math.floor(w / 2) + 3, IY + 1, w - 6, 1);
      g.globalAlpha = sold ? .35 : 1; g.drawImage(pic, cx - Math.floor(w / 2), IY - h - (on && !sold ? 1 + (Math.floor(now / 350) % 2) : 0), w, h); g.globalAlpha = 1; }
    const txt = sold ? 'SOLD' : String(it.price), tw = txt.length * 4 + 3, tx = cx - Math.floor(tw / 2), ty = IY + 5;
    g.fillStyle = K; g.fillRect(tx - 1, ty - 1, tw + 2, 11);
    g.fillStyle = sold ? '#b3261e' : it.was ? '#ffd25e' : '#fff6df'; g.fillRect(tx, ty, tw, 9);
    g.fillStyle = sold ? '#fff' : K; pxText(g, txt, tx + 2, ty + 1);
    if (it.was && !sold) { const o = String(it.was), ow = o.length * 4 - 1, ox = cx - Math.floor(ow / 2); g.fillStyle = '#7a4a2a'; pxText(g, o, ox, ty + 13); g.fillStyle = '#b3261e'; g.fillRect(ox - 1, ty + 16, ow + 2, 1); } });   /* a deal: the old price under the tag, crossed out (his ask) */
  // the posts and the awning, in the keeper's colours
  for (const x of [0, W - 5]) { g.fillStyle = K; g.fillRect(x, 0, 5, CT); g.fillStyle = '#7a4a2a'; g.fillRect(x + 1, 0, 3, CT - 1); g.fillStyle = '#96603a'; g.fillRect(x + 1, 0, 1, CT - 1); }
  const A = MK_AWN[s.col % 3], P = 12, x0 = Math.floor((W - Math.ceil(W / P / 2) * 2 * P - P) / 2);
  for (let x = x0, k = 0; x < W; x += P, k++) { const red = k % 2 === 0; g.fillStyle = K; g.fillRect(x, 0, P, 20); g.fillRect(x + 1, 20, P - 2, 1); g.fillRect(x + 2, 21, P - 4, 1);
    g.fillStyle = red ? A[0] : '#f6f1e4'; g.fillRect(x, 0, P, 16); g.fillRect(x + 1, 16, P - 2, 3); g.fillRect(x + 2, 19, P - 4, 1); g.fillRect(x + 3, 20, P - 6, 1);
    g.fillStyle = red ? A[1] : '#d5cdbd'; g.fillRect(x, 13, P, 3); g.fillRect(x + 1, 18, P - 2, 1); g.fillRect(x + 2, 19, P - 4, 1); g.fillRect(x + 3, 20, P - 6, 1); }
}
function marketOpen(i) { if (!WL.me) return; const s = mkKeeper(i); if (!s) return; if (marketClosed()) { wlSay(MK_SHUT); sfx('nope'); return; } MK.plot = i; MK.sel = 0; $('#mkMsg').textContent = ''; sfx('click'); $('#mkModal').classList.add('on'); mkPaint();
  clearInterval(MK.tick); MK.tick = setInterval(() => { if (!$('#mkModal').classList.contains('on')) { clearInterval(MK.tick); return; } if (marketClosed()) { $('#mkX').click(); wlSay(MK_SHUT); return; } mkScene(); }, 120); }
function mkPaint() {
  const i = MK.plot, s = mkKeeper(i), M = $('#mkModal'), c = $('#mkScene'); paintCoins(); if (!s) return;
  const items = mkStock()[i] || [], it = items[MK.sel] || items[0], left = it ? it.lim - (MK.me.nb[i + ':' + it.k] | 0) : 0;
  $('#mkInfo').innerHTML = it ? `<div class="mkLine"><b class="mkNm">${esc2(mkName(it))}</b>${it.was ? '<span class="mkDeal">DEAL</span>' : ''}<span class="mkPr">${it.was ? `<s>${Number(it.was).toLocaleString()}</s>` : ''}${coinHtml(it.price)}</span></div>`
    + (left < 1 ? '<div class="mkOut"><span class="mkSold">SOLD OUT</span></div>' : `<button class="btn red wide" id="mkBuy">Buy</button>`) : '';
  if ($('#mkBuy')) $('#mkBuy').onclick = () => mkDo('npcBuy', {plot: i, k: it.k}, `Bought ${mkName(it)}.`);
  const cw = M.clientWidth, ch = M.clientHeight; if (cw && ch) { const S = Math.max(3, Math.round(cw / 94)), W = Math.ceil(cw / S), H = Math.ceil(ch / S);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = W * S + 'px'; c.style.height = H * S + 'px'; } MK.foot = Math.ceil(($('#mkFoot').offsetHeight + ($('#phone').classList.contains('land') ? 12 : 28)) / S); $('#mkTop').style.top = (48 * S + 4) + 'px'; }
  mkScene();
}
async function mkDo(op, d, ok, after) {
  const b = document.activeElement && document.activeElement.tagName === 'BUTTON' ? document.activeElement : null, done = b ? btnBusy(b) : () => {};
  $('#mkMsg').textContent = '';
  try { const r = await mkOp(op, d); done(); if (ok) wlSay(ok, 'good'); sfx('coin'); if (after) after(r); mkPaint(); return r; }
  catch (e) { done(); $('#mkMsg').textContent = e.message; sfx('nope'); mkPaint(); return null; }
}

/* ---------- your old stall came back: what you got, and what did not fit ---------- */
function mkRefShow() {
  const M = MK.me, el = $('#mkRef'); if (!el) return;
  if (!M.mnote && !M.mref.length) { el.classList.remove('on'); return; }
  if (!M.mnote && !el.classList.contains('on') && !mkRefShow.ask) return;   // things still waiting: opened from the backpack's notice, not on every wallet change
  const n = M.mnote;
  $('#mkRefBody').innerHTML = (n ? `<div class="mkReq">The market has new keepers. ${n.c ? `You got <b>${Number(n.c).toLocaleString()}</b> coins back` : 'Your things are back'}${n.n ? ` and <b>${n.n}</b> thing${n.n === 1 ? '' : 's'} from your stall.` : '.'}</div>` : '')
    + (M.mref.length ? `<div class="mkSub">No room in your backpack for these</div><div class="mkGrid">${M.mref.map((it, k) => `<div class="mkCard">${thumbHtml(it, 40)}<b>${esc2(mkName(it))}</b><div class="mkRow"><button class="btn red" data-take="${k}">Take</button><button class="btn" data-drop="${k}">Drop</button></div></div>`).join('')}</div>` : '');
  $('#mkRefBody').onclick = async e => { const t = e.target.closest('[data-take]'), d = e.target.closest('[data-drop]'); if (!t && !d) return; $('#mkRefMsg').textContent = '';
    if (d && !d.dataset.sure) { d.dataset.sure = 1; d.textContent = 'Sure?'; sfx('click'); setTimeout(() => { d.textContent = 'Drop'; delete d.dataset.sure; }, 2500); return; }   // (31 Dec: asked in the button itself, never in the phone's own grey box)
    try { await srv(t ? 'mkRefTake' : 'mkRefDrop', {i: +(t || d).dataset[t ? 'take' : 'drop']}); sfx(t ? 'coin' : 'click'); } catch (x) { $('#mkRefMsg').textContent = x.message; sfx('nope'); } };
  el.classList.add('on');
}
$('#mkRefX').onclick = () => { $('#mkRef').classList.remove('on'); mkRefShow.ask = 0; sfx('close'); if (MK.me.mnote) { MK.me.mnote = null; srv('mkRefSeen', {}).catch(() => {}); } };
window.marketRefOpen = () => { mkRefShow.ask = 1; mkRefShow(); };   // the lab, and anything that wants to show what is still waiting

/* ---------- your designs (props + cosmetics you made) ---------- */
const DESIGNS = {}, COS = {}, COSNEED = {};
function designsLoad() { const u = NET.uid; if (!u || !NET.db || designsLoad.u === u) return; designsLoad.u = u;
  NET.db.ref('props/' + u).get().then(s => { for (const [k, v] of Object.entries(s.val() || {})) { const id = '@' + u + ':' + k; DESIGNS[id] = {name: v.name || (v.cos ? 'Cosmetic' : 'Prop'), cos: !!v.cos}; if (v.cos) cosNeed(id); } }).catch(() => {}); }
setInterval(designsLoad, 3000);
// a cosmetic's three views (front, side, back: 32 x 40 each, side by side) -> canvases; left = the side flipped
function cosNeed(id) {
  if (COS[id] || COSNEED[id] || id[0] !== '@' || !NET.db) return; COSNEED[id] = 1; const [u, k] = id.slice(1).split(':');
  NET.db.ref('props/' + u + '/' + k).get().then(s => { const v = s.val(); if (!v || !v.cos || !v.png) return; const im = new Image(); im.onload = () => cosMake(id, im, v.slot, v.name); im.src = v.png; }).catch(() => {});
}
function cosMake(id, im, slot, name) {
  const cut = (n, flip) => { const c = mk(32, 40), g = c.getContext('2d'); if (flip) { g.translate(32, 0); g.scale(-1, 1); } g.drawImage(im, n * 32, 0, 32, 40, 0, 0, 32, 40); return c; };
  const tops = {}, firstRow = c => { const a = c.getContext('2d').getImageData(0, 0, 32, 40).data; for (let y = 0; y < 40; y++) for (let x = 0; x < 32; x++) if (a[(y * 32 + x) * 4 + 3]) return y; return 40; };
  const V = {front: cut(0), right: cut(1), left: cut(1, true), back: cut(2)}; for (const k in V) tops[k] = firstRow(V[k]);
  COS[id] = {...V, tops, slot: slot === 'head' ? 'head' : 'body', name: name || 'Cosmetic'};
  DESIGNS[id] = DESIGNS[id] || {name: name || 'Cosmetic', cos: true};
}
const MAN_TOP = {};   // the mannequin's top row in each view (a head cosmetic sits on the top of whatever head wears it)
function manTops() { for (const d of ['front', 'right', 'back']) { const im = IMG['man/' + d]; if (!im) continue; const c = mk(32, 40), g = c.getContext('2d'); g.drawImage(im, 0, 0); const a = g.getImageData(0, 0, 32, 40).data;
  let t = 0; while (t < 40 && ![...Array(32).keys()].some(x => a[(t * 32 + x) * 4 + 3])) t++; MAN_TOP[d] = t; } MAN_TOP.left = MAN_TOP.right; }

/* ---------- wearing one: drawn over the outfit; the choice goes with you online ---------- */
let MY_COS = null; try { MY_COS = localStorage.getItem('m2_cos') || null; } catch (e) {}
const COS_OF = {};   // uid -> the cosmetic they wear (from the live players list)
function cosWear(id) { MY_COS = id || null; try { if (MY_COS) localStorage.setItem('m2_cos', MY_COS); else localStorage.removeItem('m2_cos'); } catch (e) {}
  if (NET.on && NET.me) NET.me.update({cos: MY_COS}).catch(() => {}); if (NET.db && NET.uid) NET.db.ref('users/' + NET.uid).update({cos: MY_COS}).catch(() => {}); }
setInterval(() => {   // keep up with what everyone here wears
  if (!NET.on || !NET.ref) return; if (cosWatch.ref !== NET.ref) { if (cosWatch.ref) cosWatch.ref.off('value', cosWatch.f); cosWatch.ref = NET.ref.child('players'); cosWatch.f = s => { const v = s.val() || {}; for (const [u, p] of Object.entries(v)) { COS_OF[u] = p && p.cos || null; if (COS_OF[u]) cosNeed(COS_OF[u]); } }; cosWatch.ref.on('value', cosWatch.f, () => {}); if (MY_COS) NET.me.update({cos: MY_COS}).catch(() => {}); }
}, 1500);
const cosWatch = {};
{ const _wd = wlDraw; wlDraw = function (e, t) { const o = _wd(e, t); if (o && !o.ghost) o.cos = e === WL.me ? (MY_COS && MK.me.cos[MY_COS] ? MY_COS : (MY_COS && mkLocalOk() && COS[MY_COS] ? MY_COS : null)) : (e.uid ? COS_OF[e.uid] : null); return o; }; }
{ const _dc = drawChar; drawChar = function (c) {
  const r = _dc(c); const id = c && c.cos; if (!r || !id || !COS[id] || STACK[c.name] || FLY[c.name] || (c.pose && c.pose !== 'walk') || !r.box) return r;
  const A = r.an, C = COS[id], hd = C.slot === 'head', dir = A ? A.dir : c.dir || 'front', im = C[dir] || C.front, bx = r.cx - 16 + (A ? hd ? A.x : A.bx : 0), top = A ? A.top + (hd ? A.y : -A.ly) : r.box[1] + PAD, bot = A ? A.bot - A.ly : r.box[3] - 1;   // (A: anim.js says where the head and the shoulders are now)
  // top = the sprite's own top row (box[1] is PAD above it)
  const by = C.slot === 'head' ? top - (MAN_TOP[dir] ?? 0) : bot - 37;
  // BREATHING (his ask, 24 Nov): the same as makeDir: standing still, everything above the waist moves by BREATH[...] (feet stay put),
  // and when it rises the row just above the waist stretches to fill the gap. Walking has no breathing (the walk frames bob instead).
  const set = SP[c.name], ds = set && (set[dir] || set.front), still = !c.walk && !c.pose && ds && ds.frames;
  const o = A ? hd ? 0 : A.up : still ? BREATH[Math.floor(((c.t + (c.phase || 0)) % 2600) / 200)] : 0;
  lx.globalAlpha = c.alpha ?? 1;
  if (!o) lx.drawImage(im, bx, by);
  else { const hImg = ds.h - PAD, waistY = top + hImg - Math.round(hImg * .24), cut = clamp(Math.round(waistY - by), 0, 40);
    if (cut < 40) lx.drawImage(im, 0, cut, 32, 40 - cut, bx, by + cut, 32, 40 - cut);
    if (o < 0 && cut > 0) for (let k = 0; k < -o; k++) lx.drawImage(im, 0, cut - 1, 32, 1, bx, by + cut - 1 - k, 32, 1);
    if (cut > 0) lx.drawImage(im, 0, 0, 32, cut, bx, by + o, 32, cut); }
  lx.globalAlpha = 1;
  const t = by + o + (C.tops[dir] ?? 40) + PAD; return t < r.top ? {...r, top: t} : r; }; }   // the name tag goes over a tall hat, not on it

/* ---------- the Collection: your cosmetics (wear / take off) and the maker ---------- */
(() => {
  const all = $('#collAll'), row = all && all.closest('.row'); if (!row) return;
  row.insertAdjacentHTML('beforebegin', `<div class="small" style="margin:14px 0 8px"><b>COSMETICS</b> · worn over any outfit</div><div class="ogrid" id="cosGrid"></div>`);
  $('#cosGrid').onclick = e => { const b = e.target.closest('[data-cos]'); if (!b) return; sfx('click');
    if (b.dataset.cos === 'make') { $('#collModal').classList.remove('on'); if (window.cosmeticOpen) cosmeticOpen(); return; }
    cosWear(MY_COS === b.dataset.cos ? null : b.dataset.cos); cosPaint(); };
  const obs = new MutationObserver(() => { if ($('#collModal').classList.contains('on')) cosPaint(); }); obs.observe($('#collModal'), {attributes: true, attributeFilter: ['class']});
})();
function cosPaint() {
  const g = $('#cosGrid'); if (!g) return; const own = Object.keys(MK.me.cos || {}).concat(mkLocalOk() ? Object.keys(COS).filter(id => !MK.me.cos[id]) : []);
  g.innerHTML = `<div class="ocard" data-cos="make" style="--rc:#d39b2a">${ic('pencil', 4, 'solo')}<span>Make</span><em>${MK.me.maker ? '' : ic('coin', 2) + ' ' + nf(MAKER_PRICE)}</em></div>`
    + own.map(id => { const C = COS[id]; if (!C) { cosNeed(id); return ''; } const c = mk(32, 40), x = c.getContext('2d'); const man = IMG['man/front']; if (man) { x.globalAlpha = .35; x.drawImage(man, 0, 0); x.globalAlpha = 1; } x.drawImage(C.front, 0, 0);
      return `<div class="ocard${MY_COS === id ? ' sel' : ''}" data-cos="${id}" style="--rc:#9a48ad"><img src="${c.toDataURL()}" alt="" style="image-rendering:pixelated"><span>${esc2(C.name)}</span></div>`; }).join('');
}
