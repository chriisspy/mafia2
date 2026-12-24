"""THE BOSSES IN 8 DIRECTIONS (3 Dec 2026, his note: the sprite-stack Crab King, Prince Koral and Blight's rot monster "look AWFUL and bland ...
make these in nano banana, but reference the 8 angles pixellab gives").

Three characters, each drawn by Nano Banana Pro (Higgsfield) as an EDIT of an anchor sheet: the game's own old stack bakes, at their true game size,
8 directions (the PixelLab order S, SE, E, NE / N, NW, W, SW in a 4 x 2 grid of cells), 8.6 screen px a game px on flat #00FF00. One sheet a pose.
Read back on the anchor's own grid (the median of the middle of each cell), keyed from the edges (never magenta), snapped to one flat palette per
character, one navy line round it.

Steps (run from the mafia2 folder):
  python -I tools/make_bosses.py anchor <who> <pose...>   the anchor sheets  -> ../mafia2-art/bosses/src/_anchor-<who>-<pose>.png
  python -I tools/make_bosses.py read <who> <pose...>     read the AI sheets  -> ../mafia2-art/bosses/read/<who>-<pose>.png (8 frames, 1x)
  python -I tools/make_bosses.py build                    pack everything     -> assets/bosses/<who>.png + bosses.json
"""
import json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'bosses') + os.sep
SRC, READ = ART + 'src' + os.sep, ART + 'read' + os.sep
OUT = 'assets/bosses/'
for d in (ART, SRC, READ, OUT): os.makedirs(d, exist_ok=True)
NAVY = (1, 3, 46, 255)
SQ = .55
DIRS = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW']        # the PixelLab order; dir d faces 45*d degrees clockwise from the camera
GRID = [[0, 1, 2, 3], [4, 5, 6, 7]]                        # where each direction sits in the 4 x 2 sheet
CELL = {'king': (160, 180, 132), 'koral': (176, 198, 150), 'mon': (160, 180, 150), 'ship': (300, 337, 250), 'shipm': (300, 337, 250)}   # cell w, h, and the ground line (y) in a cell, game px
K = 8                                                      # anchor: screen px a game px
MG = 18                                                    # read a margin round each cell: the AI's claws and arms often reach past its edge
def wcell(who):
    """the read sheet's cells: w, h, and the foot point (x, y) in one"""
    cw, ch, gy = CELL[who]; return cw + 2 * MG, ch + 2 * MG, cw // 2 + MG, gy + MG


def deg_of(d):
    """the stack's turn for direction d (crab.js / blight.js: a = ai / 24 * tau; facing (-sin a, cos a))"""
    return (360 - 45 * d) % 360


def outline(im):
    a = np.asarray(im).copy(); al = a[..., 3] >= 60; e = np.zeros_like(al)
    e[1:] |= al[:-1]; e[:-1] |= al[1:]; e[:, 1:] |= al[:, :-1]; e[:, :-1] |= al[:, 1:]; e &= ~al
    a[e] = NAVY; return Image.fromarray(a)


def strip_slices(path, S, rows=None, y0=0, cols=None):
    im = Image.open(path).convert('RGBA'); n = im.width // S if cols is None else cols
    out = []
    for r in range(rows):
        out.append([im.crop((z * S, y0 + r * S, z * S + S, y0 + r * S + S)) for z in range(n)])
    return out


def stack(parts, deg, sc, n):
    """parts: [(slices, S, (ox, oy), dz, yaw, mirror)], one disc sc wide, turned by deg, squashed, a pixel a slice (crabBake / mBake)"""
    h = round(sc * SQ); W, H = sc + 4, h + n + 4; out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for z in range(n):
        lay = Image.new('RGBA', (sc + 2, sc + 2), (0, 0, 0, 0)); anyp = False
        for sl, S, (ox, oy), dz, yaw, mir in parts:
            if not 0 <= z - dz < len(sl): continue
            s = sl[z - dz]
            if not s.getbbox(): continue
            if mir: s = s.transpose(Image.FLIP_LEFT_RIGHT)
            if yaw: s = s.rotate(-yaw, Image.NEAREST)
            lay.alpha_composite(s, (1 + sc // 2 + ox - S // 2, 1 + sc // 2 + oy - S // 2)); anyp = True
        if not anyp: continue
        r = lay.rotate(-deg, Image.NEAREST).resize((sc + 2, round((sc + 2) * SQ)), Image.NEAREST)
        out.alpha_composite(r, (1, H - 2 - h - z))
    o = outline(out); o.info['gy'] = H - 2 - h / 2; return o


# ---------------------------------------------------------------- the old art, baked the way the game baked it (the anchors' poses)
_KJ = None
def king_parts():
    global _KJ
    if _KJ: return _KJ
    J = json.load(open('assets/crab/crab.json'))
    B = strip_slices('assets/crab/body.png', J['body']['s'], J['body']['rows'] + 3)
    C = strip_slices('assets/crab/claw.png', J['claw']['s'], 3 + 9)
    U = strip_slices('assets/crab/clawup.png', J['clawup']['s'], 4)
    _KJ = (J, B, C, U); return _KJ

KPOSE = {   # crab.js C_POSE
    'idle': (0, ('rest', 0), ('rest', 0)), 'walk': (2, ('rest', 0), ('rest', 4)), 'raiseL': (1, ('up', 0), ('rest', -8)), 'raiseR': (1, ('rest', -8), ('up', 0)),
    'slamL': (0, ('slam', 0), ('rest', 10)), 'slamR': (0, ('rest', 10), ('slam', 0)), 'sweepL': (0, ('sweep', -95), ('rest', 10)), 'sweepR': (0, ('rest', 10), ('sweep', -95)),
    'roar': (1, ('up', 0), ('up', 0)), 'stun': (4, ('rest', 34), ('rest', 34)), 'pin': (0, ('slam', 14), ('slam', 14)), 'calm': (5, ('rest', 0), ('rest', 0)),
}

def king_old(pose, d, stage=0):
    J, B, C, U = king_parts(); b, L, R = KPOSE[pose]; sh = J['shoulder']; nb = J['body']['rows']
    parts = [(B[b], J['body']['s'], (0, 0), 0, 0, False)] + [(B[nb + g], J['body']['s'], (0, 0), 0, 0, False) for g in range(stage)]
    for (p, yaw), sd in ((L, 1), (R, -1)):
        o = (sd * sh[0], sh[1])
        if p == 'up': rows = [U[0]] + [U[1 + g] for g in range(stage)]; S = J['clawup']['s']
        else: pi = J['claw']['poses'].index(p); rows = [C[pi]] + [C[3 + pi * 3 + g] for g in range(stage)]; S = J['claw']['s']
        parts += [(r, S, o, 0, yaw * sd, sd < 0) for r in rows]
    n = max(J['body']['n'], J['clawup']['n'] + 1)
    return stack(parts, deg_of(d), J['sc'], n)

_MJ = None
def mon_parts():
    global _MJ
    if _MJ: return _MJ
    J = json.load(open('assets/blight/blight.json'))['monster']
    B = strip_slices('assets/blight/monster.png', J['body']['s'], J['body']['rows'])
    A = strip_slices('assets/blight/monster.png', J['arm']['s'], len(J['arm']['poses']), y0=J['arm']['y'])
    _MJ = (J, B, A); return _MJ

MPOSE = {   # blight.js M_POSE
    'idle': (0, 'rest', 'rest'), 'walk': (2, 'rest', 'rest'), 'raiseL': (0, 'up', 'rest'), 'raiseR': (0, 'rest', 'up'), 'slamL': (0, 'slam', 'rest'), 'slamR': (0, 'rest', 'slam'),
    'up2': (5, 'up', 'up'), 'slam2': (0, 'slam', 'slam'), 'reachL': (0, 'reach', 'rest'), 'reachR': (0, 'rest', 'reach'), 'roar': (5, 'rest', 'rest'), 'down': (4, 'slam', 'slam'),
}

def mon_old(pose, d):
    J, B, A = mon_parts(); b, L, R = MPOSE[pose]; sh = J['shoulder']; P = J['arm']['poses']
    parts = [(B[b], J['body']['s'], (0, 0), 0, 0, False)]
    for p, sd in ((L, 1), (R, -1)): parts.append((A[P.index(p)], J['arm']['s'], (sd * sh[0], sh[1]), 0, 0, sd < 0))
    return stack(parts, deg_of(d), 168, max(J['body']['n'], J['arm']['n']))

def koral_old(pose, d):
    J = json.load(open('assets/kraken/kraken.json'))['koral']; S = J['s']; im = Image.open('assets/kraken/koral.png').convert('RGBA')
    sl = [im.crop(((z % 16) * S, (z // 16) * S, (z % 16) * S + S, (z // 16) * S + S)) for z in range(J['n'])]
    return stack([(sl, S, (0, 0), 0, 0, False)], deg_of(d), S, J['n'])

OLD = {'king': king_old, 'mon': mon_old, 'koral': koral_old, 'ship': lambda pose, d: ship_full(d), 'shipm': lambda pose, d: ship_full(d, SHIP_MID)}


# ---------------------------------------------------------------- THE RECKONING (3 Dec TEST, his ask: "test making the ship in the 8 direction style")
# her stack (assets/pirate/ship.png, pirate.json ship) baked the way index.html stackFrame bakes it, at the 8 headings (stackFrame counts in 48ths:
# ai 0 = her bow down the screen, 12 = left, 24 = up, 36 = right)
SHIP_AI = [0, 42, 36, 30, 24, 18, 12, 6]          # the sheet's S, SE, E, NE, N, NW, W, SW
_SJ = None
SHIP_MID = [45, 39, 33, 27, 21, 15, 9, 3]       # (16-direction test) the headings half way between: S-SE, SE-E, E-NE, NE-N, N-NW, NW-W, W-SW, SW-S
def ship_old(row, d, AIS=None):
    global _SJ
    if _SJ is None: _SJ = (json.load(open('assets/pirate/pirate.json'))['ship'], Image.open('assets/pirate/ship.png').convert('RGBA'))
    J, im = _SJ; S = J['s']; n = min(J['n'], J['len'][row]); b0 = J['b0'][row]; cols = J['cols']; h = round(S * SQ); W, H = S + 4, h + J['n'] + 4
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); deg = (AIS or SHIP_AI)[d] / 48 * 360
    for z in range(n):
        sl = im.crop(((z % cols) * S, (b0 + z // cols) * S, (z % cols) * S + S, (b0 + z // cols) * S + S))
        if not sl.getbbox(): continue
        r = sl.rotate(-deg, Image.NEAREST).resize((S, h), Image.NEAREST); out.alpha_composite(r, (2, H - 2 - h - z))
    return outline(out)

def ship_full(d, AIS=None):
    a = ship_old(0, d, AIS); a.alpha_composite(ship_old(2, d, AIS)); a.info['gy'] = a.height - 2 - round(288 * SQ) / 2; return a

# ---------------------------------------------------------------- the anchor: 8 cells on #00FF00, K screen px a game px
def cell_xy(who, d):
    cw, ch, gy = CELL[who]
    for r, row in enumerate(GRID):
        if d in row: return row.index(d) * cw, r * ch
    raise ValueError(d)

def anchor(who, pose, frames=None):
    cw, ch, gy = CELL[who]; W, H = cw * 4, ch * 2
    a = Image.new('RGBA', (W, H), (0, 255, 0, 255)); meta = []
    for d in range(8):
        f = frames[d] if frames else OLD[who](pose, d); bb = f.getbbox(); g = f.info.get('gy', f.height - 10); f = f.crop(bb); g -= bb[1]
        x0, y0 = cell_xy(who, d); x = x0 + cw // 2 - (f.width // 2 if not frames else f.info.get('ax', f.width // 2)); y = y0 + gy - round(g)
        a.alpha_composite(f, (x, y)); meta.append([x - x0, y - y0, f.width, f.height])
    a.convert('RGB').save(SRC + f'_anchor-{who}-{pose}-1x.png')
    a.convert('RGB').resize((W * K, H * K), Image.NEAREST).save(SRC + f'_anchor-{who}-{pose}.png')
    print('anchor', who, pose, (W * K, H * K), meta)


# ---------------------------------------------------------------- reading the AI's sheet back on the anchor's grid
def is_key(q):
    r, g, b = q[..., 0].astype(int), q[..., 1].astype(int), q[..., 2].astype(int)
    return ((g > 170) & (r < 130) & (b < 130)) | ((g - np.maximum(r, b) > 95) & (g > 110))   # (#00FF00 and its fringes; moss 138,208,96 stays)

# (3 Dec, his note: "blight monster changes height depending where he is facing") each facing's art is READ at its own scale so his body (boots to the top
# of his cap, not the crystals or a raised arm) is the same height as the front view's: the AI sheet is re-sampled about his boots, never a pixel stretched.
# Measured on the idle frames (_hgrid-mon.png); the hunched front-three-quarter views (SE, SW) capped so their heads stay the front view's size.
SCALE = {'mon': {0: 1.0, 1: 1.05, 2: 1.0, 3: .84, 4: 1.08, 5: 1.05, 6: 1.07, 7: 1.2}}

def sample_scaled(path, who):
    """like sample(), but every cell drawn at SCALE[who][d] about the cell's boots point (its foot point lifted by AYFIX)"""
    cw, ch, gy = CELL[who]; W, H = cw * 4, ch * 2; a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16); G = a.shape[1] / W; Gy = a.shape[0] / H
    q = np.zeros((H, W, 3), np.uint8); q[:] = (0, 255, 0); yy, xx = np.mgrid[0:ch, 0:cw]
    for d in range(8):
        x0, y0 = cell_xy(who, d); k = SCALE[who].get(d, 1.0); fx, fy = cw / 2, gy + AYFIX.get(who, {}).get(d, 0)
        sx = x0 + fx + (xx + .5 - fx) / k; sy = y0 + fy + (yy + .5 - fy) / k
        px = np.clip((sx * G).astype(int), 0, a.shape[1] - 1); py = np.clip((sy * Gy).astype(int), 0, a.shape[0] - 1); inside = (sx >= x0) & (sx < x0 + cw) & (sy >= y0) & (sy < y0 + ch)
        st = np.stack([a[np.clip(py + dy, 0, a.shape[0] - 1), np.clip(px + dx, 0, a.shape[1] - 1)] for dy in (-2, 0, 2) for dx in (-2, 0, 2)])
        c = np.median(st, axis=0).astype(np.uint8); c[~inside] = (0, 255, 0); q[y0:y0 + ch, x0:x0 + cw] = c
    return q, G

def sample(path, who):
    """the AI's sheet on the anchor's own grid: each game px = the median of the middle 3 x 3 screen px of its cell"""
    cw, ch, gy = CELL[who]; W, H = cw * 4, ch * 2
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16); G = a.shape[1] / W; Gy = a.shape[0] / H
    ys = ((np.arange(H) + .5) * Gy).astype(int); xs = ((np.arange(W) + .5) * G).astype(int)
    st = np.stack([a[np.clip(ys + dy, 0, a.shape[0] - 1)][:, np.clip(xs + dx, 0, a.shape[1] - 1)] for dy in (-2, 0, 2) for dx in (-2, 0, 2)])
    return np.median(st, axis=0).astype(np.uint8), G

def cut_cells(q, who, keep_near=3):
    """each cell: green keyed by a flood from the cell's edges, the biggest piece and what sits close to it kept"""
    from scipy import ndimage as nd
    cw, ch, gy = CELL[who]; out = []; q = np.pad(q, ((MG, MG), (MG, MG), (0, 0)), constant_values=0); q[:MG] = q[-MG:] = q[:, :MG] = q[:, -MG:] = (0, 255, 0)
    ch, cw = ch + 2 * MG, cw + 2 * MG
    for d in range(8):
        x0, y0 = cell_xy(who, d); c = q[y0:y0 + ch, x0:x0 + cw]; key = is_key(c)
        lab, n = nd.label(key); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        body = ~np.isin(lab, list(edge)); body[key & ~np.isin(lab, list(edge))] = True
        lab2, n2 = nd.label(body, structure=np.ones((3, 3)))
        if n2 > 1:
            sz = nd.sum(body, lab2, range(1, n2 + 1)); big = lab2 == 1 + int(np.argmax(sz)); near = nd.binary_dilation(big, iterations=keep_near)
            keep = big.copy()
            for i in range(1, n2 + 1):
                m = lab2 == i
                if sz[i - 1] >= 12 and (m & near).any(): keep |= m
            body = keep
        cc = c.astype(int); body &= ~((cc[..., 1] > 190) & (cc[..., 0] < 100) & (cc[..., 2] < 100))   # (key green shut inside him, e.g. between an arm and his side)
        im = np.zeros((ch, cw, 4), np.uint8); im[body, :3] = c[body]; im[body, 3] = 255
        out.append(im)
    return out

def make_palette(cells, n=56):
    px = np.concatenate([c[c[..., 3] > 0][:, :3] for c in cells]).reshape(-1, 1, 3)
    P = [c for _, c in Image.fromarray(px).quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').getcolors(4096)]
    return np.array(P, int)

def snap(c, P):
    rgb = c[..., :3].astype(int); i = np.argmin(((rgb[..., None, :] - P[None, None]) ** 2).sum(-1), axis=-1)
    o = c.copy(); o[..., :3] = P[i]; o[c[..., 3] == 0] = 0; return o

def navy_line(c):
    """the boundary: dark edge pixels become navy, a light one gets a navy pixel outside it"""
    c = np.pad(c, ((1, 1), (1, 1), (0, 0))); return _navy_line(c)[1:-1, 1:-1]

def _navy_line(c):
    al = c[..., 3] > 0; o = c.copy(); out = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): out |= np.roll(~al, (dy, dx), (0, 1)) & al
    lum = c[..., :3].astype(int) @ np.array([30, 59, 11]) / 100
    o[out & (lum < 70)] = NAVY
    ring = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): ring |= np.roll(out & (lum >= 70), (dy, dx), (0, 1))
    o[ring & ~al] = NAVY; return o

def read(who, pose, path=None, P=None):
    q, G = (sample_scaled if who in SCALE else sample)(path or SRC + f'{who}-{pose}.png', who); cells = cut_cells(q, who)
    if P is None:
        pp = READ + f'{who}-palette.json'
        if os.path.exists(pp): P = np.array(json.load(open(pp)), int)
        else: P = make_palette(cells); json.dump(P.tolist(), open(pp, 'w'))
    cw, ch, gx, gy = wcell(who); sheet = Image.new('RGBA', (cw * 8, ch), (0, 0, 0, 0))
    for d, c in enumerate(cells): sheet.alpha_composite(Image.fromarray(navy_line(snap(c, P))), (d * cw, 0))
    sheet.save(READ + f'{who}-{pose}.png'); print('read', who, pose, 'grid', round(G, 2)); return sheet

def check(who, poses, z=3, name=None):
    cw, ch, gx, gy = wcell(who); rows = [Image.open(READ + f'{who}-{p}.png') for p in poses]
    c = Image.new('RGBA', (cw * 8, ch * len(rows)), (40, 34, 52, 255))
    for i, r in enumerate(rows): c.alpha_composite(r, (0, i * ch))
    c.resize((c.width * z, c.height * z), Image.NEAREST).save(ART + (name or f'_check-{who}-{"-".join(poses)}.png'))


# ---------------------------------------------------------------- BUILD: the game's sheets
# which read sheet each game pose comes from; reg = the body is meant to stay still in it (lined up on the base pose by its upper body)
KING = {'idleC': ('clean', 0), 'idle': ('idleR', 1), 'walk': ('walk', 1), 'raiseL': ('raiseL', 1), 'raiseR': ('raiseR', 1), 'slamL': ('slamL', 1), 'slamR': ('slamR', 1),
        'roar': ('roarR', 0), 'roarC': ('roarC', 0), 'pin': ('pinR', 1), 'pinC': ('pinC', 1), 'stun': ('stun', 0),
        'idleN': ('idleN', 1), 'roarN': ('roarN', 0), 'pinN': ('pinN', 1)}
# (3 Dec, his pick: concept A, mafia2-art/bosses/concepts/concept-a.png) the giant rebuilt from the concept; poses named by WHICH ARM moves (his rule: ONE fist,
# his right arm; the left is always the rotten tendrils): F = the fist arm (the game's R side), T = the tendril arm (the game's L side)
MON = {'idle': ('A-idle', 0), 'walk': ('A-walk2', 1), 'raiseL': ('A-raiseT', 1), 'raiseR': ('A-raiseF2', 1), 'slamL': ('A-slamT', 1), 'slamR': ('A-slamF', 1), 'reachL': ('A-reachT', 1),
       'reachR': ('A-reachF2', 1), 'up2': ('A-up2', 1), 'slam2': ('A-slam2', 0), 'roar': ('A-roar', 0), 'down': ('A-down', 0)}
KORAL = {'idle': ('idle2', 0), 'bow': ('bow', 0), 'lift': ('lift', 0)}   # (3 Dec: lift = his right claw raised, the rescue scene in kraken.js)
WHO = {'king': (KING, 'idleC'), 'mon': (MON, 'idle'), 'koral': (KORAL, 'idle')}
FIX = {}      # (who, pose, d) -> (who, pose2, d2, mirror): a cell the AI got wrong, taken from another
FIXCELL = {('mon', 'raiseR', 4): ('A-up2', 4), ('mon', 'reachL', 3): ('A-reachT2', 3), ('mon', 'reachL', 7): ('A-reachT2', 7), ('mon', 'reachR', 4): ('A-idle', 4),
           ('mon', 'down', 3): ('A-down2', 3), ('mon', 'down', 5): ('A-down2', 5)}   # (one-fist audit, 3 Dec: cells the AI swapped or turned, taken from a re-roll of the same pose or the nearest pose that passes)
#             (who, pose, d) -> a one-frame fix in src/fix/ (o-*.png) or (sheet, d)   (3 Dec: the two-fist repairs were dropped with the concept-A rebuild)

def read_single(who, name):
    """a one-frame fix: its 384 x 216 anchor (the cell at x 94) read back on that grid, keyed, the giant's palette, navy line"""
    from scipy import ndimage as nd
    a = np.asarray(Image.open(SRC + 'fix/' + name + '.png').convert('RGB')).astype(np.int16); G = a.shape[1] / 384; Gy = a.shape[0] / 216
    ys = ((np.arange(216) + .5) * Gy).astype(int); xs = ((np.arange(384) + .5) * G).astype(int)
    st = np.stack([a[np.clip(ys + dy, 0, a.shape[0] - 1)][:, np.clip(xs + dx, 0, a.shape[1] - 1)] for dy in (-2, 0, 2) for dx in (-2, 0, 2)])
    q = np.median(st, axis=0).astype(np.uint8); cw, ch, gx, gy = wcell(who); c = q[:, 94:94 + cw]; key = is_key(c)
    lab, n = nd.label(key); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}; body = ~np.isin(lab, list(edge))
    lab2, n2 = nd.label(body, structure=np.ones((3, 3)))
    if n2 > 1:
        sz = nd.sum(body, lab2, range(1, n2 + 1)); big = lab2 == 1 + int(np.argmax(sz)); near = nd.binary_dilation(big, iterations=3); keep = big.copy()
        for i in range(1, n2 + 1):
            m = lab2 == i
            if sz[i - 1] >= 12 and (m & near).any(): keep |= m
        body = keep
    im = np.zeros((ch, cw, 4), np.uint8); im[body, :3] = c[body]; im[body, 3] = 255
    P = np.array(json.load(open(READ + f'{who}-palette.json')), int); return navy_line(snap(im, P))

def cells_of(who, sheet):
    cw, ch, gx, gy = wcell(who); im = np.asarray(Image.open(READ + f'{who}-{sheet}.png').convert('RGBA'))
    return [im[:, d * cw:(d + 1) * cw].copy() for d in range(8)]

def register(base, cell, rng=6, top=.45):
    """the shift (dx, dy) that lays cell's upper body on base's"""
    al = base[..., 3] > 0; ys = np.where(al.any(1))[0]
    if not len(ys): return 0, 0
    y0, y1 = ys[0], ys[0] + int((ys[-1] - ys[0]) * top); M = np.zeros_like(al); M[y0:y1] = al[y0:y1]
    B0 = base[..., :3].astype(int); best = (1e18, 0, 0)
    for dy in range(-rng, rng + 1):
        for dx in range(-rng, rng + 1):
            Cs = np.roll(cell, (-dy, -dx), (0, 1)); d = np.abs(Cs[..., :3].astype(int) - B0).sum(-1); d[Cs[..., 3] == 0] = 300
            sc = d[M].mean() + .5 * (abs(dx) + abs(dy))
            if sc < best[0]: best = (sc, dx, dy)
    return best[1], best[2]

def claw_at(who, base, sheet):
    """where the part that moved (vs the base pose) is, per direction: its middle, from his foot point (game px, screen)"""
    from scipy import ndimage as nd
    cw, ch, gx, gy = wcell(who); Cb = cells_of(who, base); C = cells_of(who, sheet); out = []
    for d in range(8):
        dx, dy = register(Cb[d], C[d], 8); c = np.roll(C[d], (-dy, -dx), (0, 1)); b = Cb[d]
        diff = (np.abs(c[..., :3].astype(int) - b[..., :3].astype(int)).sum(-1) > 90) | ((c[..., 3] > 0) != (b[..., 3] > 0))
        new = nd.binary_opening(diff & (c[..., 3] > 0), iterations=1); lab, n = nd.label(new)
        if not n: out.append(None); continue
        sz = nd.sum(new, lab, range(1, n + 1)); ys, xs = np.where(lab == 1 + int(np.argmax(sz))); out.append((xs.mean() - gx, ys.mean() - gy))
    return out

def target(d, side, mx, my):
    """the game's own spot for his claw/hand on that side (crab.js kPt / blight.js mPt at 8 facings): side +1 = his left"""
    a = -math.radians(45 * d); c, s = math.cos(a), math.sin(a); X, Y = side * mx, my
    return X * c - Y * s, (X * s + Y * c) * SQ

# (3 Dec) the AI does not keep left and right apart: each one-sided pose takes, per direction, whichever drawn sheet has the moving claw nearest
# the side the fight means (its own spot for it), and falls back to a both-sided pose when none is near enough
PICK = {'king': {'base': 'idleR', 'slam': (27, 53, ['slamL', 'slamR'], 'pinR', 45), 'raise': (27, 53, ['raiseL', 'raiseR'], 'roarR', 0)},
}   # (the giant's sheets are drawn per arm since the concept-A rebuild: no picking)

def picks(who):
    if who not in PICK: return {}
    Pk = PICK[who]; res = {}
    for kind, v in Pk.items():
        if kind == 'base': continue
        mx, my, sheets, fb, lim = v; at = {sh: claw_at(who, Pk['base'], sh) for sh in sheets}
        for side, nm in ((1, 'L'), (-1, 'R')):
            for d in range(8):
                T = target(d, side, mx, my); best = None
                for sh in sheets:
                    m = at[sh][d]
                    if m is None: continue
                    dist = abs(m[0] - T[0]) if lim == 0 else math.hypot(m[0] - T[0], m[1] - T[1])
                    ok = (m[0] * T[0] > 0 or abs(T[0]) < 20) and m[1] < -25 if lim == 0 else dist <= lim   # (raised: the moved part is up over him, on his side)
                    if ok and (best is None or dist < best[0]): best = (dist, sh)
                res[(kind + nm, d)] = best[1] if best else fb
    print(who, 'picks', {k: v for k, v in res.items()})
    return res

AYFIX = {'mon': {0: 10, 1: -9, 2: 9, 3: 13, 4: 8, 5: 16, 6: 13, 7: 11}}   # (concept-A art, 3 Dec)   # (the AI stood him lower in some cells: px to lift each direction so his boots meet his foot point, by eye from _zoom-mon.png)
def foot_rows(c, need=3):
    n = (c[..., 3] > 0).sum(1); ys = np.where(n >= need)[0]; return ys[-1] if len(ys) else c.shape[0] - 1

def boot_bottom(f, ax, band=26):
    """the lowest row of his boots in a frame: the dark boot colours, near his middle (not the fist, the tendrils, rubble or the outline)"""
    c = f[..., :3].astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    boot = (f[..., 3] > 0) & (r + g + b < 140) & (b <= 62) & (g <= 40) & (r >= 12)   # (boot browns 21..45 / 14..33 / 52..58; the tendrils' darkest purple is bluer)
    x0, x1 = max(0, ax - band), min(f.shape[1], ax + band); n = boot[:, x0:x1].sum(1); ys = np.where(n >= 2)[0]
    return int(ys[-1]) if len(ys) else None

def frames(who):
    P, base = WHO[who]; cw, ch, gx, gy = wcell(who); C = {k: cells_of(who, v[0]) for k, v in P.items()}; out = {}; regs = {}
    for (pose, d), sh in picks(who).items():
        if pose in C and sh: C[pose][d] = cells_of(who, sh)[d]
    for (w, pose, d), (w2, p2, d2, mir) in FIX.items():
        if w == who: c = C[p2][d2]; C[pose][d] = c[:, ::-1].copy() if mir else c.copy()
    for (w, pose, d), src in FIXCELL.items():
        if w != who: continue
        if isinstance(src, tuple): C[pose][d] = cells_of(who, src[0])[src[1]]
        elif os.path.exists(SRC + 'fix/' + src + '.png'): C[pose][d] = read_single(who, src)
    for k, (src, reg) in P.items():
        out[k] = []; regs[k] = []
        for d in range(8):
            c = C[k][d]; dx, dy = register(C[base][d], c, 8) if k != base else (0, 0); regs[k].append((dx, dy))
            al = c[..., 3] > 0; ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]
            x0, y0 = xs[0], ys[0]; f = c[y0:ys[-1] + 1, x0:xs[-1] + 1]
            if who == 'mon':   # (the AI's rubble round a slammed fist kept a green cast from the key: greyed)
                f = f.copy(); lo = f[-16:]; r_, g_, b_ = (lo[..., i].astype(int) for i in range(3)); m = (lo[..., 3] > 0) & (g_ > r_ + 25) & (g_ > b_ + 5)
                v = ((r_ + g_ + b_) // 3)[m]; lo[m, 0] = (v * .9).astype(np.uint8); lo[m, 1] = (v * .9).astype(np.uint8); lo[m, 2] = np.minimum(255, v * 1.05).astype(np.uint8)
            ax, ay = gx - x0, gy - y0
            if reg and k != base and abs(dx) <= 6 and abs(dy) <= 6: ax += dx; ay += dy
            if who in AYFIX: ay += AYFIX[who].get(d, 0)
            if who == 'mon':   # (3 Dec, his note "he moved up a bit": every frame's lowest boot pixel sits on the foot point, so turning or changing pose never shifts him)
                bb = boot_bottom(f, ax)
                if bb is not None: ay = bb + 1
            elif who in ('king', 'koral'): ay += foot_rows(C[base][d]) - foot_rows(C[base][0])   # (every facing's feet on the line the front view's are on)
            out[k].append((f, int(ax), int(ay), int(x0), int(y0)))
    return out, regs, C

def pack(items, W=1024):
    """shelf packing: items = [(key, img array)], returns sheet, {key: (x, y, w, h)}"""
    order = sorted(items, key=lambda t: -t[1].shape[0]); x = y = sh = 0; pos = {}
    for k, im in order:
        h, w = im.shape[:2]
        if x + w > W: x = 0; y += sh + 1; sh = 0
        pos[k] = (x, y, w, h); x += w + 1; sh = max(sh, h)
    S = np.zeros((y + sh, W, 4), np.uint8)
    for k, im in items: x0, y0, w, h = pos[k]; S[y0:y0 + h, x0:x0 + w] = im
    return S, pos

# THE KING's ROT: the AI's growths (src/rot.png, read on its grid) stamped on his shell; one pops off each hit (crab.js)
ROT_N = 9
ROT_AT = [(70, .62, 0, 0, 0), (70, .62, 1, -8, 5), (70, .62, 7, 6, -6), (200, .6, 1, 0, 0), (200, .6, 5, 9, 3), (200, .6, 6, -7, -5), (295, .66, 2, 0, 0), (295, .66, 4, -6, 6), (295, .66, 3, 7, -2)]
# (3 clusters of 3 growths that run together: angle round the dome from his front (his left = +), how far out, which growth, px off the cluster's middle)

def rot_sprites():
    from scipy import ndimage as nd
    a = np.asarray(Image.open(READ + 'rot-raw.png').convert('RGBA')); lab, n = nd.label(a[..., 3] > 0, structure=np.ones((3, 3))); out = []
    for i, sl in enumerate(nd.find_objects(lab)):
        c = a[sl].copy(); c[lab[sl] != i + 1] = 0; rgb = c[..., :3].astype(int); on = c[..., 3] > 0
        green = (rgb[..., 1] > rgb[..., 0] + 25) & (rgb[..., 1] > rgb[..., 2]) & on
        if on.sum() < 20 or green.sum() > 3 or c.shape[1] > 18: continue
        out.append((c.shape[1] * c.shape[0], c))
    out.sort(key=lambda t: -t[0]); return [c for _, c in out]

def shell_ok(c):
    """where a growth may sit: on him, not on his crystal crown, not on his outline"""
    rgb = c[..., :3].astype(int); on = c[..., 3] > 0; r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    crys = (b > 190) & (r > 120) & (g < 150) & (b - g > 80)
    dark = rgb.sum(-1) < 90
    return on & ~crys & ~dark

def rot_place(F, C, regs, spr):
    cw, ch, gx, gy = wcell('king'); res = {}
    for d in range(8):
        base = C['idleC'][d]; ok = shell_ok(base); ys = np.where(base[..., 3].any(1) if False else (base[..., 3] > 0).any(1))[0]
        H = ys[-1] - ys[0]; sy0, sy1 = ys[0] + int(H * .28), ys[0] + int(H * .72)       # the dome's band: under the crown, over the legs
        rows = ok[sy0:sy1]; xs = np.where(rows.any(0))[0]; cx, rx = (xs[0] + xs[-1]) / 2, (xs[-1] - xs[0]) / 2 * .78; cy, ry = (sy0 + sy1) / 2, (sy1 - sy0) / 2 * .9
        a = -math.radians(45 * d); co, si = math.cos(a), math.sin(a); spots = []
        for i, (th, rho, si_, ox, oy) in enumerate(ROT_AT):
            u, v = rho * math.sin(math.radians(th)), rho * math.cos(math.radians(th)); sx, sy = u * co - v * si, u * si + v * co
            s = spr[si_ % len(spr)]; h, w = s.shape[:2]; px, py = cx + rx * sx - w / 2 + ox, cy + ry * sy - h / 2 + oy
            best = None
            for r in range(0, 7):
                for ddy in range(-r, r + 1):
                    for ddx in range(-r, r + 1):
                        if max(abs(ddx), abs(ddy)) != r: continue
                        X, Y = int(round(px + ddx)), int(round(py + ddy))
                        if X < 0 or Y < 0 or X + w > cw or Y + h > ch: continue
                        m = s[..., 3] > 0; cov = ok[Y:Y + h, X:X + w][m].mean()
                        if cov >= .97: best = (X, Y, si_); break
                    if best: break
                if best: break
            spots.append(best)
        res[d] = spots
    out = {}
    for k in F:
        out[k] = []
        for d in range(8):
            dx, dy = regs[k][d]; f, ax, ay, x0, y0 = F[k][d]; okp = shell_ok(C[k][d]); L = []
            for i, sp in enumerate(res[d]):
                if sp is None: L.append(None); continue
                s = spr[sp[2]]; h, w = s.shape[:2]; X, Y = sp[0] + dx, sp[1] + dy
                if X < 0 or Y < 0 or X + w > cw or Y + h > ch: L.append(None); continue
                cov = okp[Y:Y + h, X:X + w][s[..., 3] > 0].mean()
                L.append([int(X - x0), int(Y - y0), sp[2]] if cov >= .8 else None)
            out[k].append(L)
    return out

# points of the drawn pictures, in the base pose's frame (x, y from its top left): eyes (their glow), gem (the Seeing Stone / Koral's), for the lights
AT_G = {'mon': [{"eyes": [[0, -88], [12, -88]]}, {"eyes": [[7, -90], [15, -91]]}, {"eyes": [[26, -78]]}, {}, {}, {}, {"eyes": [[-11, -80]]}, {"eyes": [[5, -72], [12, -72]]}],   # (from his foot point; 23 Dec 2026: the old ones lay on his chest)
        'koral': [{"eyes": [[-10, -19], [11, -19]], "gem": [1, -37]}, {"eyes": [[5, -28], [17, -34]], "gem": [11, -59]}, {"eyes": [[20, -46]], "gem": [16, -58]}, {}, {}, {},
                  {"eyes": [[-13, -36]], "gem": [-10, -50]}, {"eyes": [[-7, -18]], "gem": [-11, -45]}]}
AT = {}
def at_from_ground(who, F, base):
    out = []
    for d, a in enumerate(AT_G[who]):
        f, ax, ay, x0, y0 = F[base][d]; out.append({k: ([[e[0] + ax, e[1] + ay] for e in v] if k == 'eyes' else [v[0] + ax, v[1] + ay]) for k, v in a.items()})
    return out

def king_at(F, C):
    """the King: the Seeing Stone found as what differs between the clean pose and the one with the stone taken out; his eyes under it; the crown's middle"""
    from scipy import ndimage as nd
    cw, ch, gx, gy = wcell('king'); N = cells_of('king', 'idleN'); out = []; EY = {0: [(-6, 18), (6, 18)], 1: [(-2, 17), (8, 15)], 7: [(-8, 15), (2, 17)], 2: [(4, 16)], 6: [(-4, 16)]}
    for d in range(8):
        f, ax, ay, x0, y0 = F['idleC'][d]; A = C['idleC'][d]; dx, dy = register(A, N[d], 4); n = np.roll(N[d], (-dy, -dx), (0, 1))
        diff = (np.abs(A[..., :3].astype(int) - n[..., :3].astype(int)).sum(-1) > 120) & (A[..., 3] > 0); lab, k = nd.label(diff); o = {}
        al = A[..., 3] > 0; ys, xs = np.where(al); top = ys.min(); o['crown'] = [int(xs[ys < top + 12].mean() - x0), int(top + 10 - y0)]
        if k and d in EY:
            sz = nd.sum(diff, lab, range(1, k + 1)); yy, xx = np.where(lab == 1 + int(np.argmax(sz))); g = [int(xx.mean() - x0), int(yy.mean() - y0)]; o['gem'] = g
            o['eyes'] = [[g[0] + a, g[1] + b] for a, b in EY[d]]
        else: o['gem'] = [o['crown'][0], o['crown'][1] + 22]
        out.append(o)
    return out

def build():
    J = {}
    for who in ('king', 'mon', 'koral'):
        F, regs, C = frames(who); items = [((k, d), F[k][d][0]) for k in F for d in range(8)]
        spr = rot_sprites() if who == 'king' else []
        def fill(s):   # the growth without its own outline ring (crab.js draws every growth's navy silhouette first, then the fills: a cluster gets ONE outline)
            al = s[..., 3] > 0; ring = np.zeros_like(al)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): ring |= np.roll(np.pad(~al, 1, constant_values=True), (dy, dx), (0, 1))[1:-1, 1:-1] & al
            f = s.copy(); f[ring] = 0; return f
        def sil(s): o = np.zeros_like(s); o[s[..., 3] > 0] = NAVY; return o
        items += [(('rot', i), fill(s)) for i, s in enumerate(spr)] + [(('rots', i), sil(s)) for i, s in enumerate(spr)]
        S, pos = pack(items); Image.fromarray(S).save(OUT + f'{who}.png', optimize=True)
        D = {'sheet': f'{who}.png', 'f': {k: [list(pos[(k, d)]) + [F[k][d][1], F[k][d][2]] for d in range(8)] for k in F}}
        if who == 'king': AT['king'] = king_at(F, C)
        else: AT[who] = at_from_ground(who, F, WHO[who][1])
        if who == 'king': D['rs'] = [list(pos[('rot', i)]) for i in range(len(spr))]; D['ro'] = [list(pos[('rots', i)]) for i in range(len(spr))]; D['rot'] = rot_place(F, C, regs, spr)
        J[who] = D; print(who, S.shape, 'MB decoded', round(S.shape[0] * S.shape[1] * 4 / 1e6, 1), {k: regs[k] for k in list(regs)[:3]})
    J['at'] = AT
    try: J.update({k: v for k, v in json.load(open(OUT + 'bosses.json')).items() if k not in J})   # (3 Dec: keep what other tools put in it: make_kraken8.py's 'kraken')
    except (OSError, ValueError): pass
    json.dump(J, open(OUT + 'bosses.json', 'w'), separators=(',', ':'))
    json.dump(J, open(OUT + 'bosses.json', 'w'), separators=(',', ':'))


def read_ship_sn(path):
    """the bow-down and bow-up views re-drawn on their own (two cells side by side, 600 x 338 game px): put back into a whole-sheet sample, read the usual way"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16); G = a.shape[1] / 600; Gy = a.shape[0] / 338
    ys = ((np.arange(338) + .5) * Gy).astype(int); xs = ((np.arange(600) + .5) * G).astype(int)
    st = np.stack([a[np.clip(ys + dy, 0, a.shape[0] - 1)][:, np.clip(xs + dx, 0, a.shape[1] - 1)] for dy in (-2, 0, 2) for dx in (-2, 0, 2)]); sn = np.median(st, axis=0).astype(np.uint8)
    q = np.zeros((674, 1200, 3), np.uint8); q[:] = (0, 255, 0); q[0:337, 0:300] = sn[0:337, 0:300]; q[337:674, 0:300] = sn[0:337, 300:600]
    cells = cut_cells(q, 'ship'); P = np.array(json.load(open(READ + 'ship-palette.json')), int); return {d: navy_line(snap(cells[d], P)) for d in (0, 4)}

def compose_ship(base, sn_path, name):
    """a read sheet of her: base's cells, with the bow-down and bow-up ones from the separate two-view drawing"""
    cw, ch, gx, gy = wcell('ship'); C = cells_of('ship', base); SN = read_ship_sn(sn_path); C[0], C[4] = SN[0], SN[4]
    sheet = Image.new('RGBA', (cw * 8, ch), (0, 0, 0, 0))
    for d, c in enumerate(C): sheet.alpha_composite(Image.fromarray(c), (d * cw, 0))
    sheet.save(READ + f'ship-{name}.png'); print('composed', name)

def clean_ship(base, name, dirs=(0, 4), grow=5):
    """bow-on and stern-on the AI let the green through her sails (a green-tinted haze round them): only what lies inside the old ship's own outline (a few
    px grown) is kept, and a green-tinted pixel takes the nearest of her colours with no green cast"""
    from scipy import ndimage as nd
    cw, ch, gx, gy = wcell('ship'); C = cells_of('ship', base); P = np.array(json.load(open(READ + 'ship-palette.json')), int)
    Pn = P[~((P[:, 1] > P[:, 0] + 6) & (P[:, 1] > P[:, 2] + 6))]
    for d in dirs:
        f = ship_full(d); bb = f.getbbox(); g = f.info['gy'] - bb[1]; f = f.crop(bb); old = np.zeros((ch, cw), bool)
        x0 = gx - f.width // 2; y0 = gy - round(g); al = np.asarray(f)[..., 3] > 0; old[y0:y0 + al.shape[0], x0:x0 + al.shape[1]] = al
        old = nd.binary_dilation(old, iterations=grow); c = C[d].copy(); c[~old] = 0
        rgb = c[..., :3].astype(int); gr = (c[..., 3] > 0) & (rgb[..., 1] > rgb[..., 0] + 6) & (rgb[..., 1] > rgb[..., 2] + 6)
        if gr.any():
            lum = rgb[gr].sum(-1) / 3; tgt = np.stack([lum * 1.04, lum, lum * .9], -1); i = np.argmin(((tgt[:, None, :] - Pn[None]) ** 2).sum(-1), axis=1); c[gr, :3] = Pn[i]
        lab, n = nd.label(c[..., 3] > 0, structure=np.ones((3, 3)))
        if n > 1: sz = nd.sum(c[..., 3] > 0, lab, range(1, n + 1)); c[(lab != 1 + int(np.argmax(sz))) & (lab > 0)] = 0
        c[(c[..., 0] == 1) & (c[..., 1] == 3) & (c[..., 2] == 46)] = 0; C[d] = navy_line(c)   # (her outline redrawn round what is left)
    sheet = Image.new('RGBA', (cw * 8, ch), (0, 0, 0, 0))
    for d, c in enumerate(C): sheet.alpha_composite(Image.fromarray(c), (d * cw, 0))
    sheet.save(READ + f'ship-{name}.png'); print('cleaned', name)

SHIP_K = np.array([34, 222, 50])   # (the AI's green behind her, measured off its sheets' edges)
def unmix(c, P, K=SHIP_K, keep=.5):
    """a green-tinted pixel is her colour seen through the AI's green (c = a p + (1 - a) K): the colour p of hers (no green cast) and the a that fit it
    best; a >= keep: that colour, solid; less: it was mostly the green, gone. (16-direction test, 3 Dec: the haze round her sails, ropes and pennants)"""
    c = c.copy(); rgb = c[..., :3].astype(float); gr = (c[..., 3] > 0) & (rgb[..., 1] > rgb[..., 0] + 6) & (rgb[..., 1] > rgb[..., 2] + 6)
    if not gr.any(): return c
    Pn = P[~((P[:, 1] > P[:, 0] + 6) & (P[:, 1] > P[:, 2] + 6))].astype(float); X = rgb[gr] - K; D = Pn - K
    a = np.clip((X @ D.T) / (D * D).sum(1), 0, 1); err = ((X[:, None, :] - a[..., None] * D[None]) ** 2).sum(-1); i = np.argmin(err, 1); ai = a[np.arange(len(i)), i]
    v = np.zeros((gr.sum(), 4), np.uint8); v[:, :3] = Pn[i].astype(np.uint8); v[:, 3] = 255; v[ai < keep] = 0; c[gr] = v; return c

def ship_tidy(who, base, name, swap=None, crop=(), grow=5):
    """her read sheet tidied: cells swapped in from another read (swap {d: sheet}), every green-tinted pixel unmixed, the bow-on / stern-on cells (crop) kept
    to the old ship's outline grown a little (the haze the AI paints round her there), lone specks dropped, the navy line redrawn"""
    from scipy import ndimage as nd
    cw, ch, gx, gy = wcell(who); C = cells_of(who, base); P = np.array(json.load(open(READ + 'ship-palette.json')), int); AIS = SHIP_MID if who == 'shipm' else None
    for d, sh in (swap or {}).items(): C[d] = cells_of(who, sh)[d]
    for d in range(8):
        c = C[d].copy(); c[(c[..., 0] == 1) & (c[..., 1] == 3) & (c[..., 2] == 46)] = 0   # (the old line off: redrawn round what is left)
        if d in crop:
            f = ship_full(d, AIS); bb = f.getbbox(); g = f.info['gy'] - bb[1]; f = f.crop(bb); old = np.zeros((ch, cw), bool)
            x0 = gx - f.width // 2; y0 = gy - round(g); al = np.asarray(f)[..., 3] > 0; old[y0:y0 + al.shape[0], x0:x0 + al.shape[1]] = al
            c[~nd.binary_dilation(old, iterations=grow)] = 0
        c = unmix(c, P); lab, n = nd.label(c[..., 3] > 0, structure=np.ones((3, 3)))
        if n > 1: sz = nd.sum(c[..., 3] > 0, lab, range(1, n + 1)); c[np.isin(lab, 1 + np.where(sz < 6)[0])] = 0
        C[d] = navy_line(c)
    sheet = Image.new('RGBA', (cw * 8, ch), (0, 0, 0, 0))
    for d, c in enumerate(C): sheet.alpha_composite(Image.fromarray(c), (d * cw, 0))
    sheet.save(READ + f'{who}-{name}.png'); print('tidied', who, name)

def build_ship8(full='full', hull='hull'):
    """THE RECKONING in 8 directions (a test): two layers out of two AI sheets of the same edit chain - the whole ship (full) and the same ship with her masts,
    sails and rigging taken off (hull). Her rig = the pixels where the two differ (a little grown), from the whole ship; her hull+deck = the whole ship
    everywhere else, and the rig-less sheet's deck under where the rig was. Drawn together they are the whole ship again."""
    from scipy import ndimage as nd
    cw, ch, gx, gy = wcell('ship'); A = cells_of('ship', full); Hh = cells_of('ship', hull); items = []; F = {'hull': [], 'rig': []}
    for d in range(8):
        a, h = A[d], Hh[d]; on_a, on_h = a[..., 3] > 0, h[..., 3] > 0
        c = a[..., :3].astype(int); r_, g_, b_ = c[..., 0], c[..., 1], c[..., 2]
        cream = (r_ > 150) & (g_ > 140) & (b_ > 110) & (r_ - b_ < 70)          # (sail canvas: the deck's honey is far yellower)
        diff = on_a & (~on_h | (cream & (np.abs(c - h[..., :3].astype(int)).sum(-1) > 120)))   # (rig: what stands off her hull, and sail over her deck)
        lab, n = nd.label(diff, structure=np.ones((3, 3)))
        if n: sz = nd.sum(diff, lab, range(1, n + 1)); diff = np.isin(lab, 1 + np.where(sz >= 12)[0])
        dark = (r_ + g_ + b_) < 210
        rig = diff | (nd.binary_dilation(diff, iterations=1) & on_a & dark)   # (and the dark line round it)
        R = np.zeros_like(a); R[rig] = a[rig]; Hl = a.copy(); Hl[rig] = h[rig]; Hl[rig & ~on_h] = 0
        hc = Hl[..., :3].astype(int); Hl[(hc[..., 1] > hc[..., 0] + 25) & (hc[..., 1] > hc[..., 2] + 25)] = 0   # (green the rig-less sheet left where a sail was)
        for k, L in (('hull', Hl), ('rig', R)):
            al = L[..., 3] > 0
            if not al.any(): L = np.zeros((1, 1, 4), np.uint8); F[k].append((L, 0, 0)); items.append(((k, d), L)); continue
            ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]; f = L[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
            F[k].append((f, int(gx - xs[0]), int(gy - ys[0]))); items.append(((k, d), f))
    S, pos = pack(items, 2048); Image.fromarray(S).save(OUT + 'ship8.png', optimize=True)
    J = json.load(open(OUT + 'bosses.json')); J['ship8'] = {'sheet': 'ship8.png', 'f': {k: [list(pos[(k, d)]) + [F[k][d][1], F[k][d][2]] for d in range(8)] for k in F}}
    json.dump(J, open(OUT + 'bosses.json', 'w'), separators=(',', ':')); print('ship8', S.shape, 'MB decoded', round(S.shape[0] * S.shape[1] * 4 / 1e6, 1))


def _ship_split(a, h):
    """one heading's two layers: rig = what stands well off her hull, or pale unsaturated sail (and rope) over her deck where the rig-less sheet differs, with
    the dark line round it; hull = the rest, with the rig-less sheet's deck under where the rig was. The rig-less sheet is first slid (up to 4 px) to sit on
    the whole ship's hull (the AI moves her a pixel or two between edits: else her rim comes out as rig)"""
    from scipy import ndimage as nd
    on_a = a[..., 3] > 0; c = a[..., :3].astype(int); r_, g_, b_ = c[..., 0], c[..., 1], c[..., 2]; lum = (r_ + g_ + b_) / 3
    sail = (r_ - b_ < 75) & (g_ - b_ < 50) & (lum > 95) & (np.abs(r_ - g_) < 45)        # (canvas and its grey shading; the deck's honey and the planks are far warmer)
    best = (-1, 0, 0); body = on_a & ~sail
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            hs = np.roll(h[..., 3] > 0, (dy, dx), (0, 1)); sc = (hs & body).sum() - .5 * (hs & ~on_a).sum()
            if sc > best[0]: best = (sc, dy, dx)
    h = np.roll(h, (best[1], best[2]), (0, 1)); on_h = h[..., 3] > 0
    far = ~nd.binary_dilation(on_h, iterations=2)
    diff = on_a & ((far) | (sail & (np.abs(c - h[..., :3].astype(int)).sum(-1) > 60)))
    lab, n = nd.label(diff, structure=np.ones((3, 3)))
    if n: sz = nd.sum(diff, lab, range(1, n + 1)); diff = np.isin(lab, 1 + np.where(sz >= 12)[0])
    rig = diff | (nd.binary_dilation(diff, iterations=1) & on_a & (lum < 70))
    R = np.zeros_like(a); R[rig] = a[rig]; Hl = a.copy(); Hl[rig] = h[rig]; Hl[rig & ~on_h] = 0
    hc = Hl[..., :3].astype(int); Hl[(hc[..., 1] > hc[..., 0] + 25) & (hc[..., 1] > hc[..., 2] + 25)] = 0
    return Hl, R

def build_ship16(full='tidy', hull='hull', mfull='tidy', mhull='hull'):
    """THE RECKONING in 16 directions (3 Dec test, his ask "lets try 16 directions for the ship"): the 8 (ship-<full>/<hull>) and the 8 between them
    (shipm-..., SHIP_MID), interleaved S, SSE, SE, ESE, E ... -> assets/bosses/ship16.png + bosses.json 'ship16' (f: hull / rig, 16 x [x, y, w, h, ax, ay])"""
    cw, ch, gx, gy = wcell('ship'); A, Hh, Am, Hm = cells_of('ship', full), cells_of('ship', hull), cells_of('shipm', mfull), cells_of('shipm', mhull); items = []; F = {'hull': [], 'rig': []}
    for k in range(16):
        d = k // 2; a, h = (A[d], Hh[d]) if k % 2 == 0 else (Am[d], Hm[d])
        for name, L in zip(('hull', 'rig'), _ship_split(a, h)):
            al = L[..., 3] > 0
            if not al.any(): L = np.zeros((1, 1, 4), np.uint8); F[name].append((L, 0, 0)); items.append(((name, k), L)); continue
            ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]; f = L[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
            F[name].append((f, int(gx - xs[0]), int(gy - ys[0]))); items.append(((name, k), f))
    S, pos = pack(items, 2048); Image.fromarray(S).save(OUT + 'ship16.png', optimize=True)
    J = json.load(open(OUT + 'bosses.json')); J['ship16'] = {'sheet': 'ship16.png', 'f': {n: [list(pos[(n, k)]) + [F[n][k][1], F[n][k][2]] for k in range(16)] for n in F}}
    json.dump(J, open(OUT + 'bosses.json', 'w'), separators=(',', ':')); print('ship16', S.shape, 'MB decoded', round(S.shape[0] * S.shape[1] * 4 / 1e6, 1))
    z = 1; rows = [Image.new('RGBA', (cw * 16, ch), (24, 44, 96, 255)) for _ in range(3)]
    for k in range(16):
        for r, parts in enumerate((('hull', 'rig'), ('hull',), ('rig',))):
            for n in parts: f, ax, ay = F[n][k]; rows[r].alpha_composite(Image.fromarray(f), (k * cw + gx - ax, gy - ay))
    sheet = Image.new('RGBA', (cw * 16, ch * 3)); [sheet.alpha_composite(r, (0, i * ch)) for i, r in enumerate(rows)]
    sheet.save(ART + '_check-ship16-layers-1x.png'); rows[0].save(ART + '_check-ship16-1x.png'); rows[0].resize((rows[0].width * 3, ch * 3), Image.NEAREST).save(ART + '_check-ship16-3x.png')

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else ''
    if what == 'anchor':
        who = sys.argv[2]
        for pose in sys.argv[3:]: anchor(who, pose)
    if what == 'read':
        who = sys.argv[2]
        for pose in sys.argv[3:]: read(who, pose)
        check(who, sys.argv[3:])
    if what == 'build': build()
    if what == 'ship8': build_ship8(*sys.argv[2:4])
    if what == 'shipclean': clean_ship(sys.argv[2], sys.argv[3])
    if what == 'ship16': build_ship16(*sys.argv[2:6])
    if what == 'shiptidy': ship_tidy(sys.argv[2], sys.argv[3], sys.argv[4], {int(k): v for k, v in (a.split('=') for a in sys.argv[5].split(',') if a)} if len(sys.argv) > 5 else None, tuple(int(x) for x in sys.argv[6].split(',') if x) if len(sys.argv) > 6 else ())
    if what == 'shipcompose': compose_ship(sys.argv[2], SRC + sys.argv[3], sys.argv[4])
