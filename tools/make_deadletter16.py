"""THE DEAD LETTER in 16 headings, as SEPARATE PART LAYERS (10 Dec 2026): the ghost mail boat, the "You're Next" quest's Help-ending reward.
The same method as The Reckoning (tools/make_ship16.py): her voxel stack (mafia2-art/next/rewards/final/deadletter) is only the ANCHOR, Nano Banana 3 painted
each part on white with a navy outline on that anchor's grid (mafia2-art/next/rewards/tools/ship16_anchor.py: 4 x 2 cells of 316 x 356, her canvas 308 x 323
in each, a = S, SE, E, NE, N, NW, W, SW; b = the 8 between). Read back here on that grid, 1 art px = 1 game px, never rescaled:

  1 THE GRID: each sheet's own pixel pitch and phase measured (the strongest repeat of its colour edges, ~4.30 screen px), each game px = the median of the
    middle half of its cell
  2 THE CUT: white keyed from the outside in (min channel > 232, low saturation), then any light glow the AI left outside her navy line, then
    make_ship16's tidy (spurs, notches, specks, one unbroken navy line)
  3 THE PLACE: hull and rig each slid (up to 8 px) onto the anchor's own silhouette of that part (hull = stack rows 0, 1, 3; rig = rows 2, 4, 5), so they
    stack pixel for pixel (they came back 0-3 px off); the deck layer goes where her hull went (never slid onto her deck to hide a floating box)
  4 THE DECK ITEMS (gen3 deck-a / deck-b: barrels, two cannons, boxes, bags): KNOWN FLAW, some float off her hull and some cannons point the wrong way. Each
    piece (a connected blob) is kept only if 90% of it is over her hull (12 px of slack: a gun run out past her rail) and 40% of its foot stands on her deck
    (her deck plane from the model, projected at that heading, inside her hull); then each heading looked at zoomed in, and a piece plainly wrong (a cannon
    pointing the wrong way) dropped by hand (BYHAND). Anything dropped goes whole (never cut in half). Every drop is listed in gen4/deck-report.txt.
  5 HER RIG in three (stack rows 2 aft stay, 4 mast + envelope sail, 5 jib): each rig pixel goes to the nearest of the three, each part sorted on her deck by
    where it stands along her (al), so whoever is on her deck goes behind or in front of it (sea.js V.parts)

python -I tools/make_deadletter16.py read     the six sheets -> mafia2-art/next/rewards/gen4/read/{hull,rig,deck}-NN.png
python -I tools/make_deadletter16.py build    assets/ships/deadletter/{hull,rig,deck}_16.png + deadletter.json + gen4/deadletter-check.png
"""
import json, os, sys, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location('ms16', os.path.join(ROOT, 'tools', 'make_ship16.py')); M16 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(M16)
os.chdir(ROOT)
RW = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'next', 'rewards') + os.sep
GEN3, GEN4 = RW + 'gen3/', RW + 'gen4/'
OUT = 'assets/ships/deadletter/'
NAVY = (1, 3, 46); SQ = .55
J = json.load(open(RW + 'final/deadletter/deadletter.json')); J = J.get('ship', J)
STK = Image.open(RW + 'final/deadletter/ship.png').convert('RGBA')
S = J['s']; h = round(S * SQ); NZ = J['n']; W, H = S + 4, h + NZ + 4          # her canvas: 308 x 323 (sea.js: STACK s 304, n 152, squash .55)
CW, CH = 316, 356; OX, OY = (CW - W) // 2, CH - H - 16
HALF = {'a': [0, 42, 36, 30, 24, 18, 12, 6], 'b': [45, 39, 33, 27, 21, 15, 9, 3]}
HEAD16 = [(48 - 3 * k) % 48 for k in range(16)]   # the game's order: S, SSE, SE, ESE, E ... (k = (48 - ai) / 3), as reckoning.json
NAMES = 'S SSE SE ESE E ENE NE NNE N NNW NW WNW W WSW SW SSW'.split()
MG = 8
CYC = H - 2 - h / 2                                # her middle, at the waterline, on the canvas

def bake(row, ai):
    deg = ai / 48 * 360; out = Image.new('RGBA', (W, H))
    for z, q in enumerate(J['pack']['r'][row][:NZ]):
        if not q: continue
        x, y, w, hh, ox, oy = q; sl = Image.new('RGBA', (S, S)); sl.paste(STK.crop((x, y, x + w, y + hh)), (ox, oy))
        out.alpha_composite(sl.rotate(-deg, Image.NEAREST).resize((S, h), Image.NEAREST), (2, H - 2 - h - z))
    return np.asarray(out)[..., 3] > 0
def bake_rgba(row, ai):
    deg = ai / 48 * 360; out = Image.new('RGBA', (W, H))
    for z, q in enumerate(J['pack']['r'][row][:NZ]):
        if not q: continue
        x, y, w, hh, ox, oy = q; sl = Image.new('RGBA', (S, S)); sl.paste(STK.crop((x, y, x + w, y + hh)), (ox, oy))
        out.alpha_composite(sl.rotate(-deg, Image.NEAREST).resize((S, h), Image.NEAREST), (2, H - 2 - h - z))
    a = np.asarray(out).copy(); a[a[..., 3] < 128] = 0; a[a[..., 3] > 0, 3] = 255; return a
def sil(rows, ai):
    m = np.zeros((H, W), bool)
    for r in rows: m |= bake(r, ai)
    return m | nd.binary_dilation(m)               # (with the anchor's 1 px navy line)
def row_al(row):
    """where a stack row stands along her (mean of its voxels' along, bow = +)"""
    s = n = 0
    for q in J['pack']['r'][row][:NZ]:
        if not q: continue
        x, y, w, hh, ox, oy = q; a = np.asarray(STK.crop((x, y, x + w, y + hh)))[..., 3] > 0; ys = np.where(a)[0]
        s += (ys + oy + .5 - S / 2).sum(); n += len(ys)
    return s / max(1, n)

# ------------------------------------------------------------------------------------------------ 1 the grid
def sample(path):
    """the sheet read back on her anchor's grid, a cell at a time: the pitch is the anchor's own (the sheet's size / the anchor's: 4.304 x 4.298 screen px a
    game px; measured over a whole sheet it comes out 4.30-4.31, but the AI's pixels jitter locally, so a pitch measured per cell is noise); the phase (where
    its pixel edges fall) measured per cell and per axis, then each game px = the median of the middle half of its cell"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16); Gx, Gy = a.shape[1] / (CW * 4), a.shape[0] / (CH * 2); cells = []
    for d in range(8):
        X0, Y0 = (d % 4) * CW * Gx, (d // 4) * CH * Gy; xa, ya = int(X0), int(Y0); c = a[ya:int(Y0 + CH * Gy), xa:int(X0 + CW * Gx)]
        ph = []
        for prof, G, o in ((np.abs(np.diff(c, axis=1)).sum(2).sum(0), Gx, X0 - xa), (np.abs(np.diff(c, axis=0)).sum(2).sum(1), Gy, Y0 - ya)):
            g = prof.astype(float) - prof.mean(); i = np.arange(len(g)) + 1.0; z = (g * np.exp(-2j * np.pi * (i - o) / G)).sum(); b = (np.angle(z) / (2 * np.pi) * G) % G
            ph.append(b - G if b > G / 2 else b)   # (edges at cell start + b + k G)
        xs = X0 + ph[0] + (np.arange(CW) + .5) * Gx; ys = Y0 + ph[1] + (np.arange(CH) + .5) * Gy; offs = (-.25, 0, .25)
        st = np.stack([a[np.clip(np.round(ys + dy * Gy).astype(int), 0, a.shape[0] - 1)][:, np.clip(np.round(xs + dx * Gx).astype(int), 0, a.shape[1] - 1)] for dy in offs for dx in offs])
        cells.append(np.median(st, axis=0).astype(np.uint8))
    print(os.path.basename(path), 'pitch', round(Gx, 4), round(Gy, 4))
    return cells, (Gx, Gy)

# ------------------------------------------------------------------------------------------------ 2 the cut
def deglow(k):
    """the ghost glow the AI painted round her waterline, blended into the white (light cyan / grey outside her navy line): peeled off from the outside,
    a light pixel at a time, up to 6 deep; her navy line (dark) stops it"""
    k = k.copy()
    for _ in range(6):
        al = k[..., 3] > 0; rgb = k[..., :3].astype(int); lum = rgb @ np.array([30, 59, 11]) / 100
        out = al & nd.binary_dilation(~al)
        kill = out & (lum > 150)
        if not kill.any(): break
        k[kill] = 0
    return k
def key(c, part):
    """make_ship16's key, one change: a still-white pocket inside her goes only if what rings it is mostly dark (a gap between ropes, rails, a ladder's
    rungs); a white pocket ringed by her light sail is a highlight in it and stays (keyed out, it was a hole through her sail) (a pocket keyed out there was a hole through her sail)"""
    wt = M16.is_white(c); lab, n = nd.label(wt); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge)); lum = c[..., :3].astype(int).sum(2) / 3
    pure = M16.is_white(c, 246) & ~bg; lab2, n2 = nd.label(pure)
    for i, sl in enumerate(nd.find_objects(lab2)):
        if sl is None: continue
        y0, y1, x0, x1 = max(0, sl[0].start - 2), sl[0].stop + 2, max(0, sl[1].start - 2), sl[1].stop + 2; P = lab2[y0:y1, x0:x1] == i + 1
        if P.sum() < 4: continue
        ring = nd.binary_dilation(P, iterations=2) & ~P & ~M16.is_white(c[y0:y1, x0:x1], 232)
        if not ring.any() or (lum[y0:y1, x0:x1][ring] < 120).mean() >= .5: bg[y0:y1, x0:x1] |= P
    body = ~bg
    for _ in range(2):   # (the blend ring: light, unsaturated, touching the outside)
        r, g, b = (c[..., i].astype(int) for i in range(3)); lm = (r + g + b) / 3; sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
        out = nd.binary_dilation(~body) & body; body &= ~(out & (lm > 170) & (sat < 40))
    lab3, n3 = nd.label(body, structure=np.ones((3, 3)))
    if n3: sz = nd.sum(body, lab3, range(1, n3 + 1)); body = np.isin(lab3, 1 + np.where(sz >= (10 if part == 'deck' else 8))[0])
    im = np.zeros(c.shape[:2] + (4,), np.uint8); im[body, :3] = c[body]; im[body, 3] = 255; return im
def cut_cell(q, d, part):
    c = q[d]; k = key(c, part)
    if part == 'hull': k = deglow(k)
    win = np.zeros((H + 2 * MG, W + 2 * MG, 4), np.uint8)
    sy0, sx0 = OY - MG, OX - MG; ya, xa = max(0, sy0), max(0, sx0); sub = k[ya:OY + H + MG, xa:OX + W + MG]
    win[ya - sy0:ya - sy0 + sub.shape[0], xa - sx0:xa - sx0 + sub.shape[1]] = sub
    return win

# ------------------------------------------------------------------------------------------------ 3 the place
def register(win, ref):
    A = win[..., 3] > 0; R = np.zeros_like(A); R[MG:MG + H, MG:MG + W] = ref; best = (-1e18, 0, 0)
    for dy in range(-MG, MG + 1):
        for dx in range(-MG, MG + 1):
            s = np.roll(A, (dy, dx), (0, 1)); v = (s & R).sum() - .6 * (s & ~R).sum() - .3 * (R & ~s).sum()
            if v > best[0]: best = (v, dy, dx)
    return best[1], best[2]
def place(win, dy, dx): return np.roll(win, (dy, dx), (0, 1))[MG:MG + H, MG:MG + W].copy()

# ------------------------------------------------------------------------------------------------ her deck (from the model)
Wk = J['walk']; HWT = Wk['hwt']
def hw_at(l): i = int(round(l - Wk['y0'])); return HWT[i] if 0 <= i < len(HWT) else 0
def deck_z(l): return J['qdeck'] if l < Wk['qd'] else J['fdeck'] if l > Wk['fc'] else J['deck']
def proj(a, l, z, ai):
    th = ai / 48 * 2 * np.pi; rx = a * np.cos(th) - l * np.sin(th); ry = a * np.sin(th) + l * np.cos(th)
    return 2 + S / 2 + rx, CYC + ry * SQ - z
def deck_mask(ai):
    """her deck plane (main deck, quarterdeck, foredeck at their heights), inside her bulwarks, projected at this heading"""
    m = np.zeros((H, W), bool)
    for l in np.arange(Wk['y0'], Wk['y0'] + len(HWT), .5):
        hw = hw_at(l) - 3
        if hw <= 0: continue
        for a in np.arange(-hw, hw + .01, .5):
            x, y = proj(a, l, deck_z(l), ai); xi, yi = int(round(x)), int(round(y))
            if 0 <= xi < W and 0 <= yi < H: m[yi, xi] = True
    return nd.binary_closing(m, iterations=2)

# ------------------------------------------------------------------------------------------------ 4 the deck items
DROP = []
# (by eye, 10 Dec: each heading looked at zoomed in; a point inside each piece that is plainly wrong, and why)
BYHAND = {'WSW': [(108, 212, 'a heap of sacks that reads as mush, no shape')],
          'SW': [(223, 180, 'a brown cross-shaped fragment on her quarterdeck, not a thing'), (110, 225, 'a heap that reads as mush'), (93, 227, 'a fragment by her rail')]}
def deck_pieces(dk, hull, ai, log, name):
    """each piece of the deck layer: kept, or dropped whole, and why"""
    hullA = hull[..., 3] > 0; D = deck_mask(ai) & nd.binary_erosion(hullA, iterations=2)
    al = dk[..., 3] > 0; lab, n = nd.label(al, structure=np.ones((3, 3))); out = np.zeros_like(dk); kept = []
    hullG = nd.binary_dilation(hullA, iterations=12); Dg = nd.binary_dilation(D, iterations=4)   # (a gun's muzzle may stand a little out past her rail)
    for i in range(1, n + 1):
        P = lab == i; sz = int(P.sum()); ys, xs = np.where(P)
        if sz < 6: continue
        bot = P & ~np.roll(P, -1, 0)                       # (its foot: the lowest pixel of each column)
        foot_on = (bot & Dg).sum() / max(1, bot.sum()); over = (P & hullG).sum() / sz
        why = None
        if over < .9: why = f'off her hull, floating ({over:.0%} over it)'
        elif foot_on < .4: why = f'foot not on her deck ({foot_on:.0%} on it)'
        else:
            for hx, hy, hwhy in BYHAND.get(name, []):
                if P[hy, hx]: why = 'by eye: ' + hwhy
        if why: log.append(f'{name}: dropped a piece of {sz} px at ({xs.mean():.0f}, {ys.mean():.0f}): {why}'); DROP.append(P); continue
        out[P] = dk[P]; kept.append(sz)
    log.append(f'{name}: kept {len(kept)} pieces')
    return out

# ------------------------------------------------------------------------------------------------ reading
def read():
    os.makedirs(GEN4 + 'read', exist_ok=True); log = []
    Q = {(p, hf): sample(GEN3 + f'{p}-{hf}.png')[0] for p in ('hull', 'rig', 'deck') for hf in ('a', 'b')}
    pal = {}
    for p in ('hull', 'rig', 'deck'):   # (one palette a part from both its sheets, so all 16 headings snap to the same colours)
        px = []
        for hf in ('a', 'b'):
            for d in range(8): w = cut_cell(Q[(p, hf)], d, p); px.append(w[w[..., 3] > 0][:, :3])
        px = np.concatenate(px).reshape(-1, 1, 3); n = 72 if p != 'deck' else 48
        pal[p] = np.array([c for _, c in Image.fromarray(px).quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').getcolors(4096)] + [NAVY], int)
    for hf in ('a', 'b'):
        for d, ai in enumerate(HALF[hf]):
            nm = NAMES[HEAD16.index(ai)]
            wh = cut_cell(Q[('hull', hf)], d, 'hull'); dy, dx = register(wh, sil([0, 1, 3], ai)); hull = M16.tidy(M16.snap(place(wh, dy, dx), pal['hull']), 'hull')
            wr = cut_cell(Q[('rig', hf)], d, 'rig'); ry, rx = register(wr, sil([2, 4, 5], ai)); rig = place(wr, ry, rx)
            ref = nd.binary_dilation(sil([2, 4, 5], ai), iterations=6); lab, n = nd.label(rig[..., 3] > 0, structure=np.ones((3, 3)))   # (bits far from her rig's place: gone)
            if n: keep = np.isin(lab, [i for i in range(1, n + 1) if (ref & (lab == i)).any()]); rig[~keep] = 0
            rig = M16.tidy(M16.snap(unrope(rig), pal['rig']), 'rig')
            wd = cut_cell(Q[('deck', hf)], d, 'deck'); best = (0, dy, dx)   # (the deck sheet was painted on the same anchor: it goes where her hull went, never slid onto her deck, so a box the AI left floating stays off her and is dropped)
            deck = M16.snap(place(wd, best[1], best[2]), pal['deck'])
            DROP.clear(); raw = deck; deck = deck_pieces(deck, hull, ai, log, nm)
            dbg = hull.copy(); Dm = deck_mask(ai) & nd.binary_erosion(hull[..., 3] > 0, iterations=2); dbg[Dm, 1] = np.minimum(255, dbg[Dm, 1].astype(int) + 60)
            rm = raw[..., 3] > 0; dbg[rm] = raw[rm]
            for P in DROP: dbg[P, 0] = 255
            Image.fromarray(dbg).save(GEN4 + f'read/_dbg-{ai:02d}.png')
            deck = M16.tidy(deck, 'guns') if deck[..., 3].any() else deck
            for p, c in (('hull', hull), ('rig', rig), ('deck', deck)): Image.fromarray(c).save(GEN4 + f'read/{p}-{ai:02d}.png')
            print(nm, 'hull', (dy, dx), 'rig', (ry, rx), 'deck', best[1:])
    open(GEN4 + 'deck-report.txt', 'w').write('\n'.join(log) + '\n'); print('\n'.join(log))

# ------------------------------------------------------------------------------------------------ the game's sheets
RIGROWS = [2, 4, 5]
def rig_split(c, ai):
    """her rig in three: each pixel to the nearest of the stack's rows 2 / 4 / 5 at this heading"""
    M = [bake(r, ai) for r in RIGROWS]; Dt = np.stack([nd.distance_transform_edt(~m) if m.any() else np.full(m.shape, 1e9) for m in M]); own = np.argmin(Dt, 0)
    al = c[..., 3] > 0; out = []
    for i in range(3): g = np.zeros_like(c); m = al & (own == i); g[m] = c[m]; out.append(g)
    return out
# ------------------------------------------------------------------------------------------------ her ropes, drawn by code (as The Reckoning's: his note, 3 Dec,
# "these lines of rope look super choppy. can you just draw the lines yourself"). The AI's ropes are taken out of her rig when it is read (unrope: whatever is
# thinner than 3 px and not touching her mast, yards or sails, make_ship16.strip_ropes) and her rigging drawn again here from her model (final/deadletter, make_deadletter.py rig()):
# forestay to the bowsprit, backstay to the taffrail, two shrouds a side with ratlines between them; 1 px, no gaps, the long stays sag a little. A rope
# pixel over her sail shows unless the sail there is nearer you than the rope.
MAST_L, MTOP = 6, 150
BOWSP = (0, 142, 42); TAFF = (0, -114, 39)
ROPE_C = np.array([58, 44, 32, 255], np.uint8)
def ropes():
    R = [((0, MAST_L, MTOP - 2), BOWSP, .04), ((0, MAST_L, MTOP - 4), TAFF, .03)]
    for sx in (-1, 1):
        for dy in (-8, 2): R.append(((sx * 2, MAST_L, 128), (sx * (hw_at(MAST_L + dy) - 1), MAST_L + dy, J['deck'] + J['rail']), 0))
    for z in range(J['deck'] + 12, 124, 8):   # ratlines: across the two shrouds of a side
        f = (128 - z) / (128 - J['deck'] - J['rail'])
        for sx in (-1, 1):
            a = sx * (2 + f * (hw_at(MAST_L) - 3)); R.append(((a, MAST_L - 8 + 1, z), (a, MAST_L + 2, z), 0))
    return R
def proj3(p, ai):
    a, l, z = p; th = ai / 48 * 2 * np.pi; rx = a * np.cos(th) - l * np.sin(th); ry = a * np.sin(th) + l * np.cos(th)
    return 2 + S / 2 + rx, CYC + ry * SQ - z, ry
def rope_px(p0, p1, sag):
    L = max(abs(p1[0] - p0[0]), abs(p1[1] - p0[1])); n = max(2, int(L * 2)); pts = []
    for i in range(n + 1):
        t = i / n; x = p0[0] + (p1[0] - p0[0]) * t; y = p0[1] + (p1[1] - p0[1]) * t + sag * L * 4 * t * (1 - t)
        q = (int(round(x)), int(round(y)), t)
        if not pts or q[:2] != pts[-1][:2]: pts.append(q)
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        a, b = out[-1], pts[i + 1]
        if abs(a[0] - b[0]) == 1 and abs(a[1] - b[1]) == 1: continue
        out.append(pts[i])
    if len(pts) > 1: out.append(pts[-1])
    return out
def unrope(c):
    """(read, before the tidy) the AI's ropes out, and the white it left between a rope and the sail's edge (enclosed until the rope went), and crumbs"""
    base = M16.strip_ropes(c)
    for _ in range(3):
        wt = (base[..., 3] > 0) & (base[..., :3].min(2) >= 215) & (base[..., :3].astype(int).sum(2) >= 3 * 232)
        open_ = nd.binary_propagation(nd.binary_dilation(base[..., 3] == 0) & wt, mask=wt)
        if not open_.any(): break
        base[open_] = 0
    base = M16.strip_ropes(base)   # (again: bits of rope that the white made look thick)
    lab, n = nd.label(base[..., 3] > 0, structure=np.ones((3, 3)))
    if n: sz = nd.sum(base[..., 3] > 0, lab, range(1, n + 1)); base[np.isin(lab, 1 + np.where(sz < 8)[0])] = 0
    return base
def rope_rig(c, ai):
    base = c.copy(); al = base[..., 3] > 0
    # (bits of the AI's own ropes the read left, lying along where these are drawn: gone, unless part of a sail or the mast; never at the masthead)
    R = np.zeros_like(al); top = np.zeros_like(al)
    for p0, p1, sag in ropes():
        a = proj3(p0, ai); b = proj3(p1, ai)
        for x, y, t in rope_px(a, b, sag):
            if 0 <= x < W and 0 <= y < H: R[y, x] = True
        if 0 <= int(a[0]) < W and 0 <= int(a[1]) < H: top[int(a[1]), int(a[0])] = True
    body = nd.binary_dilation(nd.binary_opening(al, structure=np.ones((5, 5))), iterations=2)
    kill = al & nd.binary_dilation(R, iterations=5) & ~body & ~nd.binary_dilation(top, iterations=7)
    base[kill] = 0; lab, n = nd.label(base[..., 3] > 0, structure=np.ones((3, 3)))
    if n: sz = nd.sum(base[..., 3] > 0, lab, range(1, n + 1)); base[np.isin(lab, 1 + np.where(sz < 8)[0])] = 0
    al = base[..., 3] > 0; out = base.copy(); th = ai / 48 * 2 * np.pi; ct, st = np.cos(th), np.sin(th)
    M = [bake(r, ai) for r in RIGROWS]; Dt = np.stack([nd.distance_transform_edt(~m) for m in M]); own = np.argmin(Dt, 0)
    for p0, p1, sag in ropes():
        a = proj3(p0, ai); b = proj3(p1, ai)
        for x, y, t in rope_px(a, b, sag):
            if not (0 <= x < W and 0 <= y < H): continue
            if al[y, x]:
                rd = a[2] + (b[2] - a[2]) * t
                if own[y, x] == 1: sd = MAST_L * ct + 3   # (the main sail: across her at the mast, bellied a little forward)
                elif own[y, x] == 2: sd = (-(x - 2 - S / 2) / st if abs(st) > .2 else 80) * ct   # (the jib: in her middle plane)
                else: sd = -1e9
                if sd > rd + 1: continue
            out[y, x] = ROPE_C
    return out
def pieces(c):
    al = c[..., 3] > 0; lab, n = nd.label(al, structure=np.ones((3, 3))); out = []
    for i in range(1, n + 1): g = np.zeros_like(c); m = lab == i; g[m] = c[m]; out.append(g)
    return out
# ------------------------------------------------------------------------------------------------ round 2 (10 Dec): her sail edges, her wheel, her near bulwark,
# her deck items' feet at the deck they stand on, where you may walk on her, her guns' muzzles
def seal(c):
    """her rig's edges: a 1 px notch (a see-through pixel with her on 3 of its 4 sides) filled navy, twice; then one navy line wherever a light pixel of hers
    meets the sea with no line (the AI's rope ran there, and went with it)"""
    c = c.copy(); N = np.array(NAVY + (255,), np.uint8)
    for _ in range(2):
        al = c[..., 3] > 0; n = sum(np.roll(al, s, ax) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)))
        fill = ~al & (n >= 3); fill[0] = fill[-1] = False; fill[:, 0] = fill[:, -1] = False; c[fill] = N
    al = c[..., 3] > 0; lum = c[..., :3].astype(int) @ np.array([30, 59, 11]) / 100; light = al & (lum > 110)
    near = np.zeros_like(al)
    for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)): near |= np.roll(light, s, ax)
    c[~al & near] = N; return c
def region_mask(ai, which):
    """her deck plane, one deck only: 'q' quarterdeck, 'm' main deck, 'f' foredeck"""
    m = np.zeros((H, W), bool)
    for l in np.arange(Wk['y0'], Wk['y0'] + len(HWT), .5):
        r = 'q' if l < Wk['qd'] else 'f' if l > Wk['fc'] else 'm'
        if r != which: continue
        hw = hw_at(l) - 3
        if hw <= 0: continue
        for a in np.arange(-hw, hw + .01, .5):
            x, y = proj(a, l, deck_z(l), ai); xi, yi = int(round(x)), int(round(y))
            if 0 <= xi < W and 0 <= yi < H: m[yi, xi] = True
    return nd.binary_closing(m, iterations=2)
ZOF = {'q': J['qdeck'], 'm': J['deck'], 'f': J['fdeck']}
def piece_foot(g, ai, R):
    """which deck a piece stands on (most of its foot on it), and its foot: ground y less her middle (the sort key sea.js compares with a deck point's y)"""
    P = g[..., 3] > 0; bot = P & ~np.roll(P, -1, 0); yb = np.where(P)[0].max()
    sc = {r: (nd.binary_dilation(bot, iterations=2) & R[r]).sum() for r in R}; r = max(sc, key=sc.get)
    if not sc[r]: r = 'm'
    return r, int(round(yb + ZOF[r] - CYC))
def footprint(g):
    """where a piece stands on her deck, as seen: what is left of it once its own height (about 6 px: a crate, a bag, a gun on its carriage) is taken off
    its top (each of its pixels with another of its pixels 6 above it); a long gun pointing at you stands along all of it, a crate on its lower part"""
    P = g[..., 3] > 0; F = P & np.roll(P, 6, 0); return F if F.any() else P
def unproj(x, y, z, ai):
    th = ai / 48 * 2 * np.pi; rx = x - 2 - S / 2; ry = (y + z - CYC) / SQ
    return rx * np.cos(th) + ry * np.sin(th), -rx * np.sin(th) + ry * np.cos(th)
WG = {'C': 3, 'a0': -48, 'nx': 33}
def walk_z(a, l):
    st = Wk['stairs']; aa = abs(a)
    if l <= Wk['qd']: return J['qdeck']
    if l >= Wk['fc']: return J['fdeck']
    if l < st[3] and aa >= st[0] - 4: return int(np.clip(round(J['qdeck'] + Wk['qd'] - l), J['deck'] + 1, J['qdeck']))
    return J['deck']
def walk_grid(ai, hull, feet):
    """where feet may go on her at this heading, 3 x 3 of her own units a cell: inside her bulwarks (5 in from them), on her drawn hull, never in her mast,
    her wheel, or where a deck item stands (its foot, as drawn at this heading)"""
    C, a0, nx = WG['C'], WG['a0'], WG['nx']; ny = (len(HWT) + C - 1) // C; A = nd.binary_erosion(hull[..., 3] > 0, iterations=2); Fp = nd.binary_dilation(feet, iterations=1)
    g = np.zeros((ny, nx), np.uint8)
    for j in range(ny):
        for i in range(nx):
            a, l = a0 + i * C + 1.5, Wk['y0'] + j * C + 1.5; hw = hw_at(l)
            if hw <= 0 or l < Wk['y0'] + 4 or abs(a) > hw - 5: continue
            if any(abs(a) <= Wk['mr'] + 1.5 and abs(l - m) <= Wk['mr'] + 1.5 for m in Wk['masts']): continue
            if abs(a) <= 9 and Wk['wheel'][0] - 3 <= l <= Wk['wheel'][1] + 1: continue
            x, y = proj(a, l, walk_z(a, l), ai); xi, yi = int(round(x)), int(round(y))
            if not (0 <= xi < W and 0 <= yi < H) or not A[yi, xi] or Fp[yi, xi]: continue
            g[j, i] = 1
    return g
def iron(g):
    rgb = g[..., :3].astype(int); lum = rgb @ np.array([30, 59, 11]) / 100; sat = rgb.max(2) - rgb.min(2); nv = (np.abs(rgb - np.array(NAVY)).sum(2) < 30)
    return (g[..., 3] > 0) & ~nv & (sat < 40) & (lum > 35) & (lum < 125)
def muzzles(ai, pieces_):
    """her guns at this heading: a piece mostly iron is a cannon; its muzzle = its iron pixel furthest out over her side (taken back onto her at gun height)"""
    out = {}
    for g in pieces_:
        I = iron(g); P = g[..., 3] > 0
        if I.sum() < 40 or I.sum() / P.sum() < .25: continue
        ys, xs = np.where(I); best = None
        for x, y in zip(xs, ys):
            for z in (J['deck'] + 7, J['qdeck'] + 7):
                a, l = unproj(x, y, z, ai)
                if abs(deck_z(l) + 7 - z) > .5 or hw_at(l) <= 0: continue
                if best is None or abs(a) > abs(best[0]): best = (a, l, z)
        if best and abs(best[0]) > hw_at(best[1]) - 12:
            sd = 1 if best[0] > 0 else -1
            if sd not in out or abs(best[0]) > abs(out[sd][0]): out[sd] = best
    return out
def build():
    os.makedirs(OUT, exist_ok=True)
    L = {p: [np.asarray(Image.open(GEN4 + f'read/{p}-{ai:02d}.png').convert('RGBA')) for ai in HEAD16] for p in ('hull', 'rig', 'deck')}
    L['rig'] = [rope_rig(seal(c), ai) for c, ai in zip(L['rig'], HEAD16)]   # (her edges sealed, then her ropes: drawn, not the AI's)
    AL = [round(row_al(r)) for r in RIGROWS]; print('rig rows along', AL)
    out = {'W': W, 'H': H, 'heads': 16, 's': S, 'n': NZ, 'squash': SQ, 'order': 'k = (48 - ai) / 3: ' + ', '.join(NAMES)}
    items = []; F = []
    for k, c in enumerate(L['hull']): f, x, y = M16.crop(c); items.append((k, f)); F.append([x, y])
    Sh, pos = M16.pack(items); Image.fromarray(Sh).save(OUT + 'hull_16.png', optimize=True); out['hull'] = {'sheet': 'hull_16.png', 'f': [list(pos[k]) + F[k] for k in range(16)]}
    items = []; F = []
    for k, c in enumerate(L['rig']):
        row = []
        for i, g in enumerate(rig_split(c, HEAD16[k])):
            if not g[..., 3].any(): continue
            f, x, y = M16.crop(g); items.append(((k, i), f)); row.append((i, x, y))
        F.append(row)
    Sh, pos = M16.pack(items); Image.fromarray(Sh).save(OUT + 'rig_16.png', optimize=True)
    out['rig'] = {'sheet': 'rig_16.png', 'f': [[list(pos[(k, i)]) + [x, y, AL[i]] for i, x, y in F[k]] for k in range(16)], 'which': 'aft stay, mast + sail, jib; last = where it stands along her'}
    items = []; F = []; walk = []; guns = []; qn = 0
    for k, c in enumerate(L['deck']):
        row = []; ai = HEAD16[k]; R = {r: region_mask(ai, r) for r in ('q', 'm', 'f')}; feet = np.zeros((H, W), bool); P = pieces(c)
        for i, g in enumerate(P):
            r, ft = piece_foot(g, ai, R); qn += r != 'm'; feet |= footprint(g)
            f, x, y = M16.crop(g); items.append(((k, i), f)); row.append((i, x, y, ft))   # (foot: its lowest row at the height of the deck it stands on, as a deck point's ground y less her middle)
        F.append(row); walk.append(walk_grid(ai, L['hull'][k], feet)); guns.append(muzzles(ai, P))
    print('deck pieces on her quarterdeck or foredeck:', qn)
    if items: Sh, pos = M16.pack(items)
    else: Sh, pos = np.zeros((1, 1, 4), np.uint8), {}
    Image.fromarray(Sh).save(OUT + 'deck_16.png', optimize=True)
    out['deck'] = {'sheet': 'deck_16.png', 'f': [[list(pos[(k, i)]) + [x, y, ft] for i, x, y, ft in F[k]] for k in range(16)], 'which': 'one piece each; last = its foot (ground y - her middle) for sorting'}
    out['geo'] = {k: J[k] for k in ('bow', 'stern', 'hw', 'wheel', 'whl', 'qdeck', 'deck', 'fdeck', 'wl')}
    # her wheel (stack row 3's place, her hull's own pixels there) and her bulwarks (row 1's place, off her deck): their own pictures, cut from her hull
    # (her painted hull has no wheel: the AI left it out at every heading. Her wheel is her model's own (stack row 3, the anchor the sheets were painted on),
    # its colours as they are, with the game's navy line round it: so the one at her wheel has a wheel to stand at, sorted in front of them or behind)
    for nm, row in (('wheel', J['helm']), ('rim', 1)):
        items = []; F2 = []
        for k, c in enumerate(L['hull']):
            ai = HEAD16[k]
            if nm == 'wheel':
                g = bake_rgba(row, ai); a = g[..., 3] > 0; ring = nd.binary_dilation(a) & ~a; g[ring] = NAVY + (255,)
            else:
                m = nd.binary_dilation(bake(row, ai), iterations=1) & (c[..., 3] > 0) & ~nd.binary_erosion(deck_mask(ai), iterations=1)
                g = np.zeros_like(c); g[m] = c[m]
            if not g[..., 3].any(): F2.append(None); continue
            f, x, y = M16.crop(g); items.append((k, f)); F2.append((x, y))
        Sh, pos = M16.pack(items); Image.fromarray(Sh).save(OUT + f'{nm}_16.png', optimize=True)
        out[nm] = {'sheet': f'{nm}_16.png', 'f': [list(pos[k]) + list(F2[k]) if F2[k] else None for k in range(16)]}
        L[nm] = items; L[nm + '_at'] = F2
    # where you may walk on her: a grid a heading, one bit a cell (row by row from her stern, a = a0 + i C + C/2, l = y0 + j C + C/2), as hex
    ny = walk[0].shape[0]
    out['walk'] = dict(WG, l0=Wk['y0'], ny=ny, g=[np.packbits(w.reshape(-1)).tobytes().hex() for w in walk], qd=Wk['qd'], fc=Wk['fc'], stairs=Wk['stairs'], wheel=Wk['wheel'], seat=J['wheel'])
    # her guns: per heading, a muzzle a side [a, l, z] (along her model; seen at that heading), else where most headings have it
    med = {}
    for sd in (-1, 1):
        v = np.array([g[sd] for g in guns if sd in g]); med[sd] = [round(float(x), 1) for x in np.median(v, 0)] if len(v) else [sd * (J['hw'] - 4), 0, J['deck'] + 7]
    out['guns'] = [[[round(float(x), 1) for x in g[sd]] if sd in g else med[sd] for sd in (-1, 1)] for g in guns]
    print('guns seen', sum(len(g) for g in guns), 'of 32; median', med)
    print('walk cells', [int(w.sum()) for w in walk])
    out['walk_debug'] = None; del out['walk_debug']
    json.dump(out, open(OUT + 'deadletter.json', 'w'), separators=(',', ':'))
    for p in ('hull', 'rig', 'deck'): im = Image.open(OUT + f'{p}_16.png'); print(p, im.size, 'MB', round(im.size[0] * im.size[1] * 4 / 1e6, 1))
    checks(L)

def checks(L):
    """all 16 composited (hull, deck items, rig) on a sea blue, 4 x 4, at x4; and each layer alone at x2"""
    bg = (24, 44, 96, 255); K = 4; sh = Image.new('RGBA', (W * 4, (H + 12) * 4), bg)
    for k in range(16):
        s = Image.fromarray(L['hull'][k])
        for kk, f in L.get('wheel', []):
            if kk == k: s.alpha_composite(Image.fromarray(f), tuple(L['wheel_at'][k]))
        s.alpha_composite(Image.fromarray(L['deck'][k])); s.alpha_composite(Image.fromarray(L['rig'][k]))
        sh.alpha_composite(s, ((k % 4) * W, (k // 4) * (H + 12) + 12))
    sh = sh.convert('RGB').resize((sh.width * K, sh.height * K), Image.NEAREST)
    from PIL import ImageDraw
    d = ImageDraw.Draw(sh)
    for k in range(16): d.text(((k % 4) * W * K + 12, (k // 4) * (H + 12) * K + 8), NAMES[k], fill=(255, 255, 255))
    sh.save(GEN4 + 'deadletter-check.png', optimize=True)
    for p in ('hull', 'deck', 'rig'):
        o = Image.new('RGBA', (W * 8, H * 2), bg)
        for k, c in enumerate(L[p]): o.alpha_composite(Image.fromarray(c), ((k % 8) * W, (k // 8) * H))
        o.convert('RGB').resize((o.width * 2, o.height * 2), Image.NEAREST).save(GEN4 + f'_check-{p}-2x.png')

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else ''
    if what == 'read': read()
    elif what == 'build': build()
    else: print(__doc__)
