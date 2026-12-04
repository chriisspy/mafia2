"""THE RECKONING in 16 headings, as SEPARATE PART LAYERS (3 Dec 2026 test, his ask: "make sure layers are separated ... start with the base hull/deck,
then add the sails, ... small flag waving at the top, cannons ... i want to be able to eventually have a store for the ships to customize each part").

Each part is drawn by Nano Banana Pro ON ITS OWN, on solid white with a navy outline (his method: a hard navy-vs-white edge to cut out on), from an anchor
of that part alone: her own stack's rows baked at the heading (assets/pirate/ship.png, assets/naval/guns.png), placed on her stack's own canvas
(W = s + 4, H = round(s * .55) + n + 4, the same canvas sea.js draws her on) inside each cell. Read back on the anchor's grid, the white keyed from the
outside in, then each part slid (up to 6 px) onto its anchor, so every part sits on the same geometry and they stack pixel for pixel.

  hull   her hull and deck, rails, stern castle, wheel (ship rows 0, 1, 3)
  rig    masts, yards, sails, ropes (ship row 2); sea.js still splits it fore / aft (pirate.js pqRigParts)
  guns   the four cannons on her deck (naval guns rows 1 + 3), cut into the four guns by the stack's own single-gun rows
  flag   drawn by code (pirate.js): a pennant at the top of her rig, waving, on the side away from her bow

python -I tools/make_ship16.py anchor            the anchors (6 sheets: hull / rig / guns x the 8 headings and the 8 between)
python -I tools/make_ship16.py read <part> <a|b> <src.png>    read one AI sheet (a = S, SE, E ...; b = the 8 between)
python -I tools/make_ship16.py build            assets/ships/reckoning/{hull,rig,guns}_16.png + reckoning.json + the check pictures
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'ships', 'reckoning') + os.sep
OUT = 'assets/ships/reckoning/'
SQ = .55
NAVY = (1, 3, 46)
K = 4                                         # anchor: screen px a game px
CW, CH = 300, 337                             # a cell (4 x 2 of them: 1200 x 674 game px, 16:9)
GRID = [[0, 1, 2, 3], [4, 5, 6, 7]]
HALF = {'a': [0, 42, 36, 30, 24, 18, 12, 6], 'b': [45, 39, 33, 27, 21, 15, 9, 3]}   # stackFrame 48ths: a = S, SE, E, NE, N, NW, W, SW; b = the 8 between
HEAD16 = [(48 - 3 * k) % 48 for k in range(16)]   # the game's order: S, SSE, SE, ESE, E ... (k = (48 - ai) / 3)
_P = json.load(open('assets/pirate/pirate.json'))['ship']; _N = json.load(open('assets/naval/naval.json'))
S = _P['s']; h = round(S * SQ); W, H = S + 4, h + _P['n'] + 4      # her canvas: 292 x 305
OX, OY = (CW - W) // 2, CH - H - 16           # where her canvas sits in a cell
MG = 6                                        # how far a part may have drifted

_IM = {}
def bake(png, J, row, ai):
    """stackFrame's bake, in Python: one row of a stack at one heading, on her canvas"""
    if png not in _IM: _IM[png] = Image.open(png).convert('RGBA')
    im = _IM[png]; n = min(J.get('n', 999), J['len'][row]); b0 = J['b0'][row]; cols = J['cols']; deg = ai / 48 * 360
    out = Image.new('RGBA', (W, H))
    for z in range(n):
        sl = im.crop(((z % cols) * S, (b0 + z // cols) * S, (z % cols) * S + S, (b0 + z // cols) * S + S))
        if not sl.getbbox(): continue
        r = sl.rotate(-deg, Image.NEAREST).resize((S, h), Image.NEAREST); out.alpha_composite(r, (2, H - 2 - h - z))
    return out

def outline(im):
    a = np.asarray(im).copy(); al = a[..., 3] > 0; ring = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): ring |= np.roll(al, (dy, dx), (0, 1))
    a[ring & ~al] = NAVY + (255,); return Image.fromarray(a)

def part_old(part, ai):
    """the anchor picture of one part at one heading (her stack)"""
    if part == 'hull':
        a = bake('assets/pirate/ship.png', _P, 0, ai); a.alpha_composite(bake('assets/pirate/ship.png', _P, 1, ai)); a.alpha_composite(bake('assets/pirate/ship.png', _P, 3, ai)); return a
    if part == 'rig': return bake('assets/pirate/ship.png', _P, 2, ai)
    if part == 'guns': a = bake('assets/naval/guns.png', _N['guns'], 1, ai); a.alpha_composite(bake('assets/naval/guns.png', _N['guns'], 3, ai)); return a
    if part == 'gun1': return bake('assets/naval/guns.png', _N['guns'], 0, ai)     # (port: her first gun alone)
    if part == 'gun3': return bake('assets/naval/guns.png', _N['guns'], 2, ai)     # (starboard: its first gun alone)
    raise ValueError(part)

def anchor_rigctx(half):
    """the rig's anchor in context: the new hull (read) with her stack's rig over it, so the AI sees a ship and keeps the rig in place (it is then asked to
    paint the hull out to white); a rig alone on white came back redrawn big and anywhere"""
    a = Image.new('RGBA', (CW * 4, CH * 2), (255, 255, 255, 255))
    for d, ai in enumerate(HALF[half]):
        x0, y0 = cell_xy(d); f = Image.open(ART + f'read/hull-{ai:02d}.png').convert('RGBA'); f.alpha_composite(outline(part_old('rig', ai))); a.alpha_composite(f, (x0 + OX, y0 + OY))
    a = a.convert('RGB'); a.save(ART + f'_anchor-rigctx-{half}-1x.png'); a.resize((a.width * K, a.height * K), Image.NEAREST).save(ART + f'_anchor-rigctx-{half}.png')
    print('anchor rigctx', half)

def cell_xy(d):
    for r, row in enumerate(GRID):
        if d in row: return row.index(d) * CW, r * CH

def anchor(part, half):
    a = Image.new('RGBA', (CW * 4, CH * 2), (255, 255, 255, 255))
    for d, ai in enumerate(HALF[half]):
        x0, y0 = cell_xy(d); f = outline(part_old(part, ai)); a.alpha_composite(f, (x0 + OX, y0 + OY))
    a = a.convert('RGB'); a.save(ART + f'_anchor-{part}-{half}-1x.png'); a.resize((a.width * K, a.height * K), Image.NEAREST).save(ART + f'_anchor-{part}-{half}.png')
    print('anchor', part, half)

# ------------------------------------------------------------------------------------------------ reading
def sample(path):
    """the AI's sheet on the anchor's grid: each game px = the median of the middle 3 x 3 screen px of its cell"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16); Wg, Hg = CW * 4, CH * 2; G = a.shape[1] / Wg; Gy = a.shape[0] / Hg
    ys = ((np.arange(Hg) + .5) * Gy).astype(int); xs = ((np.arange(Wg) + .5) * G).astype(int)
    st = np.stack([a[np.clip(ys + dy, 0, a.shape[0] - 1)][:, np.clip(xs + dx, 0, a.shape[1] - 1)] for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
    return np.median(st, axis=0).astype(np.uint8)

def is_white(c, lo=232):
    r, g, b = (c[..., i].astype(int) for i in range(3)); return (r >= lo) & (g >= lo) & (b >= lo) & (np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b) < 18)

def key(c, part):
    """white out: from the cell's edges inward through near-white; then any still-white pocket of 4 px or more (between ropes, under a yard); then the light
    fringe the AI blends between its navy line and the white; a lone speck gone"""
    wt = is_white(c); lab, n = nd.label(wt); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    pure = is_white(c, 246); lab2, n2 = nd.label(pure)
    if n2: sz = nd.sum(pure, lab2, range(1, n2 + 1)); bg |= np.isin(lab2, 1 + np.where(sz >= 4)[0])
    body = ~bg
    for _ in range(2):   # (the blend ring: light, unsaturated, touching the outside)
        r, g, b = (c[..., i].astype(int) for i in range(3)); lum = (r + g + b) / 3; sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
        out = nd.binary_dilation(~body) & body; body &= ~(out & (lum > 170) & (sat < 40))
    lab3, n3 = nd.label(body, structure=np.ones((3, 3)))
    if n3: sz = nd.sum(body, lab3, range(1, n3 + 1)); body = np.isin(lab3, 1 + np.where(sz >= (3 if part == 'guns' else 8))[0])
    im = np.zeros(c.shape[:2] + (4,), np.uint8); im[body, :3] = c[body]; im[body, 3] = 255; return im

def snap(c, P):
    rgb = c[..., :3].astype(int); i = np.argmin(((rgb[..., None, :] - P[None, None]) ** 2).sum(-1), axis=-1)
    o = c.copy(); o[..., :3] = P[i]; o[c[..., 3] == 0] = 0; return o

def navy_edge(c):
    """her outline: every edge pixel of a part that is dark becomes navy; a light one gets a navy pixel outside it"""
    c = np.pad(c, ((1, 1), (1, 1), (0, 0))); al = c[..., 3] > 0; o = c.copy(); out = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(~al, (dy, dx), (0, 1)) & al
    lum = c[..., :3].astype(int) @ np.array([30, 59, 11]) / 100; o[out & (lum < 75), :3] = NAVY
    ring = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): ring |= np.roll(out & (lum >= 75), (dy, dx), (0, 1))
    o[ring & ~al] = NAVY + (255,); return o[1:-1, 1:-1]

N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
def _n4(m):
    """how many of a pixel's 4 neighbours are set"""
    m = np.pad(m, 1).astype(np.int8); return sum(np.roll(m, d, (0, 1)) for d in N4)[1:-1, 1:-1]

def tidy(c, part):
    """(3 Dec, his note: "the edges look a bit choppy with some light browns on the edges") pure pixel cleanup of a keyed part, no blur:
    1 the tan halo the AI leaves OUTSIDE its own navy line goes (a light pixel on the edge with a dark one just inside it), twice
    2 jaggies: a 1-px spur (a pixel with at most one neighbour) goes, a 1-px notch (an empty pixel with three or four) is filled from its neighbours,
      twice (not on the rig: its ropes are 1 px lines, only lone specks go there)
    3 lone specks along her lines (a pixel next to a dark line or the edge whose colour none of its 8 neighbours has, lighter than them: the light bits along the rails) take their neighbours' colour
    4 her outline drawn again: every pixel that touches the outside becomes navy, so it is one unbroken 1-px navy line all the way round"""
    c = c.copy(); al = c[..., 3] > 0
    lum = lambda: c[..., :3].astype(int) @ np.array([30, 59, 11]) / 100
    for _ in range(2):
        L = lum(); dark = al & (L < 70); edge = al & (_n4(al) < 4)
        inner_dark = np.zeros_like(al)
        for d in N4: inner_dark |= np.roll(dark, d, (0, 1))
        halo = edge & ~dark & inner_dark; c[halo] = 0; al = c[..., 3] > 0
    for _ in range(2):
        n = _n4(al)
        if part != 'rig':
            spur = al & (n <= 1); c[spur] = 0; al = c[..., 3] > 0; n = _n4(al)
        else:
            n8 = nd.convolve(al.astype(int), np.ones((3, 3), int), mode='constant') - al; c[al & (n8 == 0)] = 0; al = c[..., 3] > 0; n = _n4(al)
        notch = ~al & (n >= 3); ys, xs = np.where(notch)
        for y, x in zip(ys, xs):
            nb = [c[y + dy, x + dx] for dy, dx in N4 if 0 <= y + dy < c.shape[0] and 0 <= x + dx < c.shape[1] and c[y + dy, x + dx, 3] > 0]
            nb.sort(key=lambda q: int(q[0]) + int(q[1]) + int(q[2])); c[y, x] = nb[len(nb) // 2]
        al = c[..., 3] > 0
    H_, W_ = al.shape; L = lum(); key = c[..., 0].astype(np.int64) << 16 | c[..., 1].astype(np.int64) << 8 | c[..., 2]
    P = np.pad(key, 1, constant_values=-1); A = np.pad(al, 1); same = np.zeros_like(al); nbs = []
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy == dx == 0: continue
            k = P[1 + dy:1 + dy + H_, 1 + dx:1 + dx + W_]; a = A[1 + dy:1 + dy + H_, 1 + dx:1 + dx + W_]; same |= (k == key) & a; nbs.append((dy, dx))
    near = nd.binary_dilation((L < 70) & al, structure=np.ones((3, 3))) | nd.binary_dilation(~al, iterations=2)   # (only along her lines and edges: the rails, the sheer; the deck's own grain stays)
    lone = al & ~same & (_n4(al) == 4) & near
    for y, x in zip(*np.where(lone)):
        ring = [tuple(c[y + dy, x + dx, :3]) for dy, dx in nbs if c[y + dy, x + dx, 3] > 0]
        best = max(set(ring), key=ring.count)
        if sum(int(v) for v in best) < int(c[y, x, 0]) + int(c[y, x, 1]) + int(c[y, x, 2]): c[y, x, :3] = best
    edge = al & (_n4(al) < 4); c[edge, :3] = NAVY; c[edge, 3] = 255
    return c

def register(cut, ref):
    """the shift that lays the part on its anchor (silhouettes)"""
    A = cut[..., 3] > 0; R = np.zeros_like(A); R[MG:MG + H, MG:MG + W] = ref; best = (-1e9, 0, 0)
    for dy in range(-MG, MG + 1):
        for dx in range(-MG, MG + 1):
            s = np.roll(A, (dy, dx), (0, 1)); v = (s & R).sum() - .6 * (s & ~R).sum() - .3 * (R & ~s).sum()
            if v > best[0]: best = (v, dy, dx)
    return best[1], best[2]

def palette(part):
    p = ART + f'palette-{part}.json'
    if os.path.exists(p): return np.array(json.load(open(p)), int)
    return None

def read(part, half, path):
    q = sample(path); P = palette(part); out = []
    if P is None:   # (one palette a part: made from its first sheet read, kept, so its other sheet snaps to the same colours)
        px = []
        for d in range(8):
            x0, y0 = cell_xy(d); c = q[y0:y0 + CH, x0:x0 + CW]; k = key(c, part); px.append(k[k[..., 3] > 0][:, :3])
        px = np.concatenate(px).reshape(-1, 1, 3); P = np.array([c for _, c in Image.fromarray(px).quantize(64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').getcolors(4096)] + [NAVY], int)
        json.dump(P.tolist(), open(ART + f'palette-{part}.json', 'w'))
    for d, ai in enumerate(HALF[half]):
        x0, y0 = cell_xy(d); c = q[y0:y0 + CH, x0:x0 + CW]; k = key(c, part)
        cut = np.zeros((H + 2 * MG, W + 2 * MG, 4), np.uint8); ys, xs = y0 + OY - MG, x0 + OX - MG   # her canvas and a margin, out of the cell
        sy0, sx0 = max(0, OY - MG), max(0, OX - MG); sub = k[sy0:OY + H + MG, sx0:OX + W + MG]; cut[sy0 - (OY - MG):sy0 - (OY - MG) + sub.shape[0], sx0 - (OX - MG):sx0 - (OX - MG) + sub.shape[1]] = sub
        ref = np.asarray(outline(part_old(part, ai)))[..., 3] > 0; dy, dx = register(cut, ref)
        cut = np.roll(cut, (dy, dx), (0, 1))[MG:MG + H, MG:MG + W]
        if part in ('rig', 'guns'):   # (bits of other parts the AI left, e.g. the wheel's post on a rig sheet: only pieces that touch the part's own place stay)
            al = cut[..., 3] > 0; lab, n = nd.label(al, structure=np.ones((3, 3))); near = nd.binary_dilation(ref, iterations=4)
            if n: keep = np.isin(lab, [i for i in range(1, n + 1) if (near & (lab == i)).any()]); cut[~keep] = 0
        cut = tidy(snap(cut, P), part); out.append((ai, cut, (dy, dx)))
    for ai, c, sh in out: Image.fromarray(c).save(ART + f'read/{part}-{ai:02d}.png')
    print('read', part, half, [o[2] for o in out])

# ------------------------------------------------------------------------------------------------ the game's sheets
def pack(items, Wp=2048):
    order = sorted(items, key=lambda t: -t[1].shape[0]); x = y = sh = 0; pos = {}
    for k, im in order:
        hh, ww = im.shape[:2]
        if x + ww > Wp: x = 0; y += sh + 1; sh = 0
        pos[k] = (x, y, ww, hh); x += ww + 1; sh = max(sh, hh)
    Sh = np.zeros((y + sh, Wp, 4), np.uint8)
    for k, im in items: x0, y0, ww, hh = pos[k]; Sh[y0:y0 + hh, x0:x0 + ww] = im
    return Sh, pos

def crop(c):
    al = c[..., 3] > 0
    if not al.any(): return np.zeros((1, 1, 4), np.uint8), 0, 0
    ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]; return c[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], int(xs[0]), int(ys[0])

def split_guns(c, ai):
    """the four guns apart: each pixel goes to the nearest of the stack's own four guns (rows 0 / 1 / 2 / 3: one gun, two guns, a side each)"""
    g1 = np.asarray(part_old('gun1', ai))[..., 3] > 0; g12 = np.asarray(bake('assets/naval/guns.png', _N['guns'], 1, ai))[..., 3] > 0
    g3 = np.asarray(part_old('gun3', ai))[..., 3] > 0; g34 = np.asarray(bake('assets/naval/guns.png', _N['guns'], 3, ai))[..., 3] > 0
    M = [g1, g12 & ~g1, g3, g34 & ~g3]; D = np.stack([nd.distance_transform_edt(~m) if m.any() else np.full(m.shape, 1e9) for m in M])
    own = np.argmin(D, 0); al = c[..., 3] > 0; out = []
    for i in range(4): g = np.zeros_like(c); m = al & (own == i); g[m] = c[m]; out.append(g)
    return out   # port gun 1, port gun 2, starboard gun 1, starboard gun 2

def flag_at(rig):
    """the top of her rig (the main mast's cap): where the flag flies"""
    al = rig[..., 3] > 0
    if not al.any(): return [W // 2, 20]
    ys = np.where(al.any(1))[0]; y = ys[0]; xs = np.where(al[y])[0]; return [int(xs.mean()), int(y)]

# ------------------------------------------------------------------------------------------------ her ropes, drawn by code
# (3 Dec, his note: "these lines of rope look super choppy. can you just draw the lines yourself") the AI's ropes are taken out of her rig layer (whatever
# is thinner than 3 px and not touching her masts, yards or sails), and her rigging drawn again here: each rope between points of her model (her stack's own
# geometry: masts at along -13 and 51, their tops at z 142 / 129, her bowsprit tip, her rails), projected the way stackFrame bakes her at that heading, as a
# clean 1-px line (no gaps, no doubled corners); the long stays sag a little. A rope whose low end is nearer you than its mast goes over her sails, else under.
ROPE = '#2a1a12'
_W = _P['walk']; MASTS = [(-13, 142), (51, 129)]; BOW = (136, 43)
def hw_at(l): i = int(round(l - _W['y0'])); return _W['hwt'][max(0, min(len(_W['hwt']) - 1, i))]
def deck_z(l): return _P['qdeck'] if l < _W['qd'] else _P['fdeck'] if l > _W['fc'] else _P['deck']
def ropes():
    R = []
    for m, T in MASTS:
        for d in (-9, 5):
            for sd in (-1, 1): R.append(((0, m, T - 10), (sd * hw_at(m + d), m + d, deck_z(m + d) + _P['rail']), 0, m))
    (mm, mt), (fm, ft) = MASTS
    R.append(((0, fm, ft - 4), (0, BOW[0], BOW[1]), .05, fm))                               # her forestay, to the bowsprit
    R.append(((0, mm, mt - 4), (0, fm, 44), .04, mm))                                       # her mainstay, down to the foremast
    for sd in (-1, 1): R.append(((0, mm, mt - 6), (sd * hw_at(-108), -108, deck_z(-108) + _P['rail']), .02, mm))   # her backstays
    return R
def proj(p, ai):
    a, l, z = p; th = ai / 48 * 2 * np.pi; rx = a * np.cos(th) - l * np.sin(th); ry = a * np.sin(th) + l * np.cos(th)
    return 2 + S / 2 + rx, H - 2 - h / 2 + ry * SQ - z, ry
def rope_px(p0, p1, sag):
    """the pixels of a rope from p0 to p1 (canvas px) and how far along it each is (t): a gentle sag (down the screen) for the long ones, 1 px, pixel-perfect"""
    L = max(abs(p1[0] - p0[0]), abs(p1[1] - p0[1])); n = max(2, int(L * 2)); pts = []
    for i in range(n + 1):
        t = i / n; x = p0[0] + (p1[0] - p0[0]) * t; y = p0[1] + (p1[1] - p0[1]) * t + sag * L * 4 * t * (1 - t)
        q = (int(round(x)), int(round(y)), t)
        if not pts or q[:2] != pts[-1][:2]: pts.append(q)
    out = [pts[0]]   # (no L-shaped corners: a pixel between two diagonal neighbours goes)
    for i in range(1, len(pts) - 1):
        a, b = out[-1], pts[i + 1]
        if abs(a[0] - b[0]) == 1 and abs(a[1] - b[1]) == 1: continue
        out.append(pts[i])
    out.append(pts[-1]); return out
def strip_ropes(c):
    al = c[..., 3] > 0; thick = nd.binary_opening(al, structure=np.ones((3, 3))); keep = al & nd.binary_dilation(thick, iterations=1)
    lab, n = nd.label(keep, structure=np.ones((3, 3)))   # (and what is left of a dashed AI rope: small pieces on their own)
    if n: sz = nd.sum(keep, lab, range(1, n + 1)); keep &= np.isin(lab, 1 + np.where(sz >= 40)[0])
    thin = keep & ~nd.binary_dilation(nd.binary_opening(keep, structure=np.ones((4, 4))), iterations=2)   # (a rope's first few px left sticking out of a mast or yard)
    lab, n = nd.label(thin, structure=np.ones((3, 3)))
    if n: sz = nd.sum(thin, lab, range(1, n + 1)); keep &= ~np.isin(lab, 1 + np.where(sz <= 70)[0])
    o = c.copy(); o[~keep] = 0; return o
_RIGM = {}
def rig_halves(ai):
    """which of her rig's pixels hang from which mast at this heading: her stack's rig slices baked twice, the half of each slice aft of the middle between her
    masts and the half fore of it (pirate.js pqRigMask's own rule), each grown a little"""
    if ai in _RIGM: return _RIGM[ai]
    J = _P; im = _IM.get('assets/pirate/ship.png') or Image.open('assets/pirate/ship.png').convert('RGBA'); _IM['assets/pirate/ship.png'] = im
    js = int(round(S / 2 + (MASTS[0][0] + MASTS[1][0]) / 2)); deg = ai / 48 * 360; M = []
    for y0, y1 in ((0, js), (js, S)):
        out = Image.new('RGBA', (W, H)); b0 = J['b0'][2]; cols = J['cols']
        for z in range(J['len'][2]):
            sl = im.crop(((z % cols) * S, (b0 + z // cols) * S, (z % cols) * S + S, (b0 + z // cols) * S + S)); a = np.asarray(sl).copy(); a[:y0, :, 3] = 0; a[y1:, :, 3] = 0
            if not a[..., 3].any(): continue
            r = Image.fromarray(a).rotate(-deg, Image.NEAREST).resize((S, h), Image.NEAREST); out.alpha_composite(r, (2, H - 2 - h - z))
        M.append(nd.binary_dilation(np.asarray(out)[..., 3] > 0, iterations=4))
    _RIGM[ai] = M; return M
def sail_depth(X, mast_l, ai):
    """how near you a point of the sail on that mast is (its ground y in her model, down the screen = nearer): her sails stand across her at the mast"""
    th = ai / 48 * 2 * np.pi; c, s_ = np.cos(th), np.sin(th)
    a = np.clip((X - (2 + S / 2) + mast_l * s_) / c, -70, 70) if abs(c) > .2 else 0
    return a * s_ + mast_l * c
def rope_rig(c, ai):
    """her rig layer with her ropes drawn on: a rope pixel shows unless a sail or mast nearer you than the rope (at that very pixel) covers it"""
    base = strip_ropes(c); col = np.array([int(ROPE[i:i + 2], 16) for i in (1, 3, 5)] + [255], np.uint8)
    al = base[..., 3] > 0; aft, fore = rig_halves(ai); out = base.copy(); th = ai / 48 * 2 * np.pi
    for p0, p1, sag, m in ropes():
        a = proj(p0, ai); b = proj(p1, ai)
        for x, y, t in rope_px(a, b, sag):
            if not (0 <= x < W and 0 <= y < H): continue
            if al[y, x]:
                rd = a[2] + (b[2] - a[2]) * t   # (the rope's own depth there)
                owners = [MASTS[1][0]] if fore[y, x] and not aft[y, x] else [MASTS[0][0]] if aft[y, x] and not fore[y, x] else [MASTS[0][0], MASTS[1][0]]
                if max(sail_depth(x, l, ai) for l in owners) > rd + 1: continue   # (a nearer sail: the rope runs behind it)
            out[y, x] = col
    return out

def build():
    os.makedirs(OUT, exist_ok=True); J = {'W': W, 'H': H, 'heads': 16, 'order': 'k = (48 - ai) / 3: S, SSE, SE, ESE, E, ENE, NE, NNE, N, NNW, NW, WNW, W, WSW, SW, SSW'}
    L = {p: [np.asarray(Image.open(ART + f'read/{p}-{ai:02d}.png').convert('RGBA')) for ai in HEAD16] for p in ('hull', 'rig', 'guns')}
    L['rig'] = [rope_rig(c, ai) for c, ai in zip(L['rig'], HEAD16)]   # (her ropes: drawn, not the AI's)
    for p in ('hull', 'rig'):
        items = []; F = []
        for k, c in enumerate(L[p]): f, x, y = crop(c); items.append((k, f)); F.append([x, y])
        Sh, pos = pack(items); Image.fromarray(Sh).save(OUT + f'{p}_16.png', optimize=True)
        J[p] = {'sheet': f'{p}_16.png', 'f': [list(pos[k]) + F[k] for k in range(16)]}; print(p, Sh.shape, 'MB', round(Sh.shape[0] * Sh.shape[1] * 4 / 1e6, 1))
    items = []; F = []
    for k, c in enumerate(L['guns']):
        row = []
        for i, g in enumerate(split_guns(c, HEAD16[k])): f, x, y = crop(g); items.append(((k, i), f)); row.append([x, y])
        F.append(row)
    Sh, pos = pack(items); Image.fromarray(Sh).save(OUT + 'guns_16.png', optimize=True)
    J['guns'] = {'sheet': 'guns_16.png', 'f': [[list(pos[(k, i)]) + F[k][i] for i in range(4)] for k in range(16)], 'which': 'port 1, port 2, starboard 1, starboard 2'}
    print('guns', Sh.shape, 'MB', round(Sh.shape[0] * Sh.shape[1] * 4 / 1e6, 1))
    J['flag'] = {'at': [flag_at(c) for c in L['rig']]}
    json.dump(J, open(OUT + 'reckoning.json', 'w'), separators=(',', ':'))
    checks(L)

def checks(L):
    names = 'S SSE SE ESE E ENE NE NNE N NNW NW WNW W WSW SW SSW'.split(); bgc = (24, 44, 96, 255)
    def strip(cells):
        o = Image.new('RGBA', (W * 16, H), bgc)
        for k, c in enumerate(cells): o.alpha_composite(Image.fromarray(c), (k * W, 0))
        return o
    stacked = []
    for k in range(16):
        s = Image.fromarray(L['hull'][k]); s.alpha_composite(Image.fromarray(L['guns'][k])); s.alpha_composite(Image.fromarray(L['rig'][k])); stacked.append(np.asarray(s))
    for name, cells in (('hull', L['hull']), ('rig', L['rig']), ('guns', L['guns']), ('stacked', stacked)):
        o = strip(cells); o.save(ART + f'_check-{name}-1x.png'); o.resize((o.width * 3, o.height * 3), Image.NEAREST).save(ART + f'_check-{name}-3x.png')

if __name__ == '__main__':
    os.makedirs(ART + 'read', exist_ok=True); what = sys.argv[1] if len(sys.argv) > 1 else ''
    if what == 'anchor':
        for p in ('hull', 'rig', 'guns'):
            for hf in ('a', 'b'): anchor(p, hf)
    if what == 'read': read(sys.argv[2], sys.argv[3], sys.argv[4])
    if what == 'rigctx':
        for hf in ('a', 'b'): anchor_rigctx(hf)
    if what == 'build': build()
