"""THE KRAKEN'S HEAD IN 8 DIRECTIONS (3 Dec 2026, his note: "let's do the same thing for the kraken head", after the Crab King, Prince Koral and the
Blight monster went from sprite stacks to Nano Banana Pro art in PixelLab's 8 directions: tools/make_bosses.py).

The head above the water (mantle, eye bulges, brow, barnacles, the rot-green mottling of concept C, the thick arm roots at the bottom that the sea
covers) drawn by Nano Banana Pro (Higgsfield) as an EDIT of an anchor sheet: the old head stack (assets/kraken/head.png) baked at the 8 directions
(S, SE, E, NE / N, NW, W, SW in a 4 x 2 grid of cells) with its old eyes on, a little bigger, on flat #00FF00. One sheet a pose. Read back on the
anchor's own grid with make_bosses.py's reader (green keyed from the edges, never magenta), snapped to ONE flat palette, one navy line round it.

Steps (run from the mafia2 folder):
  python -I tools/make_kraken8.py anchor              the anchor sheet      -> ../mafia2-art/kraken/8dir/src/_anchor.png (+ -1x)
  python -I tools/make_kraken8.py read <pose...>      read the AI sheets    -> ../mafia2-art/kraken/8dir/read/<pose>.png (8 frames, 1x)
  python -I tools/make_kraken8.py build               pack                  -> assets/bosses/kraken.png, and 'kraken' (+ at.kraken) merged into
                                                                               assets/bosses/bosses.json (crab.js bossArt('kraken') loads it)
"""
import json, math, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_bosses as mb   # (it chdirs to the mafia2 folder)

ART = os.path.join(os.path.dirname(mb.ROOT), 'mafia2-art', 'kraken', '8dir') + os.sep
SRC, READ = ART + 'src' + os.sep, ART + 'read' + os.sep
for d in (ART, SRC, READ): os.makedirs(d, exist_ok=True)
CW, CH, GY = 222, 250, 190         # a cell (game px; 8:9 so the 4 x 2 sheet is 16:9) and the line in it the old stack's middle sits on
SC = 1.15                          # the old head a little bigger: GRAND on a phone
mb.CELL['kraken'] = (CW, CH, GY)


def old_head(d):
    """the old stack turned to direction d, with its eyes (eye.png's open frame) where kraken.js put them"""
    J = json.load(open('assets/kraken/kraken.json')); H = J['head']; S = H['s']
    im = Image.open('assets/kraken/head.png').convert('RGBA')
    sl = [im.crop(((z % 16) * S, (z // 16) * S, (z % 16) * S + S, (z // 16) * S + S)) for z in range(H['n'])]
    deg = mb.deg_of(d); f = mb.stack([(sl, S, (0, 0), 0, 0, False)], deg, S, H['n']); gy = f.info['gy']
    E = Image.open('assets/kraken/eye.png').convert('RGBA'); ej = J['eye']; eye = E.crop(((ej['n'] - 1) * ej['w'], 0, ej['n'] * ej['w'], ej['h']))
    a = math.radians(deg); ca, sa = math.cos(a), math.sin(a); cx = f.width / 2
    for e, n in zip(H['eyes'], H['norm']):
        if n[0] * sa + n[1] * ca < -.05: continue
        ex = e[0] * ca - e[1] * sa; ey = (e[0] * sa + e[1] * ca) * J['squash']
        q = eye if e[0] > 0 else eye.transpose(Image.FLIP_LEFT_RIGHT)
        f.alpha_composite(q, (round(cx + ex - ej['w'] / 2), round(gy + ey - e[2] - ej['h'] / 2)))
    f = f.resize((round(f.width * SC), round(f.height * SC)), Image.NEAREST); f.info['gy'] = gy * SC
    return f


def anchor():
    W, H = CW * 4, CH * 2; a = Image.new('RGBA', (W, H), (0, 255, 0, 255))
    for d in range(8):
        f = old_head(d); g = f.info['gy']; cx = f.width / 2; bb = f.getbbox(); f = f.crop(bb); g -= bb[1]; cx -= bb[0]   # (the stack's middle stays on the cell's middle)
        x0, y0 = mb.cell_xy('kraken', d); a.alpha_composite(f, (x0 + CW // 2 - round(cx), y0 + GY - round(g)))
    a.convert('RGB').save(SRC + '_anchor-1x.png')
    a.convert('RGB').resize((W * 8, H * 8), Image.NEAREST).save(SRC + '_anchor.png'); print('anchor', (W * 8, H * 8))


def hybrid(src='idle', old=(3, 5), name='_anchor2'):
    """(3 Dec) the AI drew the head well but turned NE and NW toward you: a second anchor of its own good views (read back, at the grid) with the old
    stack's back three-quarter views in those cells as guides, for every pose to be an edit of"""
    W, H = CW * 4, CH * 2; a = Image.new('RGBA', (W, H), (0, 255, 0, 255)); C = raw_cells(src)
    for d in range(8):
        x0, y0 = mb.cell_xy('kraken', d)
        if d in old:
            f = old_head(d); g = f.info['gy']; cx = f.width / 2; bb = f.getbbox(); f = f.crop(bb); g -= bb[1]; cx -= bb[0]
            a.alpha_composite(f, (x0 + CW // 2 - round(cx), y0 + GY - round(g)))
        else:
            c = Image.fromarray(mb.navy_line(C[d])); a.alpha_composite(c.crop((mb.MG, mb.MG, mb.MG + CW, mb.MG + CH)), (x0, y0))
    a.convert('RGB').save(SRC + name + '-1x.png'); a.convert('RGB').resize((W * 8, H * 8), Image.NEAREST).save(SRC + name + '.png'); print(name)


# (3 Dec) the AI kept NE and NW as the old stack's crude look in every pose: two sheets of only those views (4 poses x NE, NW each), redrawn in detail
BACKS = {'backA': ['idle2', 'rage', 'hurt', 'dead'], 'backB': ['roar', 'rageRoar', 'strain', 'blink']}

def backs():
    for name, poses in BACKS.items():
        W, H = CW * 4, CH * 2; a = Image.new('RGBA', (W, H), (0, 255, 0, 255))
        for i, p in enumerate(poses):
            C = raw_cells(p)
            for j, d in enumerate((3, 5)):
                x0, y0 = mb.cell_xy('kraken', i * 2 + j); c = Image.fromarray(mb.navy_line(C[d])); a.alpha_composite(c.crop((mb.MG, mb.MG, mb.MG + CW, mb.MG + CH)), (x0, y0))
        a.convert('RGB').save(SRC + '_' + name + '-1x.png'); a.convert('RGB').resize((W * 8, H * 8), Image.NEAREST).save(SRC + '_' + name + '.png'); print(name)


def read(pose, path=None):
    """the AI's sheet on the anchor's own grid, each cell keyed from its edges: read/<pose>-raw.png (true colours; build snaps them all to one palette)"""
    q, G = mb.sample(path or SRC + pose + '.png', 'kraken'); cells = mb.cut_cells(q, 'kraken')
    cw, ch = CW + 2 * mb.MG, CH + 2 * mb.MG; sheet = Image.new('RGBA', (cw * 8, ch), (0, 0, 0, 0))
    for d, c in enumerate(cells): sheet.alpha_composite(Image.fromarray(c), (d * cw, 0))
    sheet.save(READ + pose + '-raw.png'); print('read', pose, 'grid', round(G, 2))


def raw_cells(pose):
    cw = CW + 2 * mb.MG; im = np.asarray(Image.open(READ + pose + '-raw.png').convert('RGBA'))
    return [im[:, d * cw:(d + 1) * cw].copy() for d in range(8)]


def check(poses, z=2, name=None, P=None):
    """the poses as the game will have them (snapped, lined), on a dark sea colour"""
    cw, ch = CW + 2 * mb.MG, CH + 2 * mb.MG; c = Image.new('RGBA', (cw * 8, ch * len(poses)), (16, 22, 48, 255))
    for i, p in enumerate(poses):
        for d, q in enumerate(raw_cells(p)):
            if P is not None: q = mb.navy_line(mb.snap(q, P))
            c.alpha_composite(Image.fromarray(q), (d * cw, i * ch))
    c.resize((c.width * z, c.height * z), Image.NEAREST).save(ART + (name or '_check-' + '-'.join(poses) + '.png'))


# ---------------------------------------------------------------- BUILD
# the game's poses and the sheet each comes from (blink only gives the eyelids: patches laid over idle)
GAME = {'idle': 'idle2', 'roar': 'roar', 'hurt': 'hurt', 'rage': 'rage', 'rageRoar': 'rageRoar', 'strain': 'strain', 'dead': 'dead'}
SHEETS = ['idle2', 'blink', 'roar', 'hurt', 'rage', 'rageRoar', 'strain', 'dead']
FIX = {('rage', 4): ('strain', 4)}    # (rage's back view came out as a FRONT view, eyes and all: strain's back view, the same veins)
NPAL = 72
# NE (3) / NW (5) redrawn on their own (backs()): backB kept its cells' directions and states; backA turned them toward you (not used)
BACKFIX = {('roar', 3): ('backB', 0), ('roar', 5): ('backB', 1), ('rageRoar', 3): ('backB', 2), ('rageRoar', 5): ('backB', 3), ('strain', 3): ('backB', 4), ('strain', 5): ('backB', 5)}


def clean(c):
    """the AI left pockets of the key colour INSIDE him (between curled arms): those are holes, not him"""
    rgb = c[..., :3].astype(int); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    k = (c[..., 3] > 0) & (g > 170) & (r < 110) & (b < 110) & (g - np.maximum(r, b) > 100)
    c = c.copy(); c[k] = 0
    for _ in range(2):   # (and the key's fringe: green-cast pixels on his edge, from the AI's soft border with the green)
        al = c[..., 3] > 0; edge = al & ~(np.roll(al, 1, 0) & np.roll(al, -1, 0) & np.roll(al, 1, 1) & np.roll(al, -1, 1))
        rgb = c[..., :3].astype(int); gr = edge & (rgb[..., 1] > rgb[..., 0] + 25) & (rgb[..., 1] > rgb[..., 2] + 25); c[gr] = 0
    return c


def eye_mask(c, red=False):
    rgb = c[..., :3].astype(int); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; on = c[..., 3] > 0
    if red: return on & (r > 170) & (g < 100)
    return on & (r > 185) & (g > 200) & (b < 150)       # the glowing yellow (the rot blotches are greener and darker, the barnacles bluer)


NEYE = [2, 1, 1, 1, 0, 1, 1, 1]   # eyes seen in each direction (S shows both)

def eyes_of(c, red=False, near=None, n_max=2):
    """each eye: E (iris + the pupil inside it), the iris colour, the pupil pixels; the biggest round glowing pieces, at most n_max"""
    from scipy import ndimage as nd
    iris = eye_mask(c, red)
    if near is not None: iris &= near
    lab, n = nd.label(iris, structure=np.ones((3, 3))); out = []
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 8: continue
        E = nd.binary_fill_holes(nd.binary_closing(m, iterations=2) | m)
        if E.sum() < .35 * (np.ptp(np.where(E)[0]) + 1) * (np.ptp(np.where(E)[1]) + 1): continue   # (a vein, not an eye)
        ys, xs = np.where(E); lum = c[..., :3].astype(int) @ np.array([30, 59, 11]) / 100
        pup = E & ~m & (lum < 110)
        col = np.median(c[m][:, :3], axis=0).astype(np.uint8)
        out.append({'E': E, 'iris': m, 'pup': pup, 'col': col, 'c': (xs.mean(), ys.mean()), 'bb': (xs.min(), ys.min(), xs.max(), ys.max())})
    out.sort(key=lambda e: -e['E'].sum()); out = out[:n_max]; out.sort(key=lambda e: e['c'][0]); return out


def look_patch(c, e, s):
    """the eye with its pupil moved s px sideways (inside the eye), as a patch: (x0, y0, img)"""
    x0, y0, x1, y1 = e['bb']; x0 -= 1; y0 -= 1; x1 += 1; y1 += 1; p = c[y0:y1 + 1, x0:x1 + 1].copy(); E = e['E'][y0:y1 + 1, x0:x1 + 1]; P = e['pup'][y0:y1 + 1, x0:x1 + 1]
    if not P.any(): return None
    src = p.copy(); I = e['iris'][y0:y1 + 1, x0:x1 + 1]
    for yy, xx in zip(*np.where(P)):   # the pupil's old place: the iris colour of its row (its shading), else the eye's
        row = np.where(I[yy])[0]; p[yy, xx, :3] = src[yy, row[np.argmin(abs(row - xx))], :3] if len(row) else e['col']
    for yy, xx in zip(*np.where(P)):
        X = xx + s
        if 0 <= X < p.shape[1] and E[yy, X]: p[yy, X] = src[yy, xx]
    a = np.zeros_like(p); a[E | P] = p[E | P]; return x0, y0, a


def lid_patch(base, closed, e, pad=3, half=False):
    x0, y0, x1, y1 = e['bb']; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; x0 = max(0, x0); y0 = max(0, y0)
    p = closed[y0:y1 + 1, x0:x1 + 1].copy()
    if half: hb = base[y0:y1 + 1, x0:x1 + 1]; m = (y1 - y0 + 1) // 2 + 1; p[m:] = hb[m:]
    keep = (p[..., 3] > 0) & (base[y0:y1 + 1, x0:x1 + 1][..., 3] > 0); p[~keep] = 0   # (never past his own outline)
    return x0, y0, p


def build():
    from scipy import ndimage as nd
    R = {s: [clean(c) for c in raw_cells(s)] for s in SHEETS}
    for (p, d), (s2, d2) in FIX.items(): R[GAME[p]][d] = R[s2][d2].copy()
    for (p, d), (s2, c2) in BACKFIX.items():
        if os.path.exists(READ + s2 + '-raw.png'): R[p][d] = clean(raw_cells(s2)[c2])
    # ONE palette: the skin, rot and barnacles by median cut, and the eyes' own glowing yellows and reds kept apart (else the cut melts them into the rot)
    allc = [c for s in SHEETS for c in R[s]]; ye = [c * eye_mask(c)[..., None] for c in allc]; re = [c * eye_mask(c, True)[..., None] for c in allc]
    rest = [c * ~(eye_mask(c) | eye_mask(c, True))[..., None] for c in allc]
    P = np.concatenate([mb.make_palette(rest, NPAL), mb.make_palette(ye, 6), mb.make_palette(re, 6)]); json.dump(P.tolist(), open(READ + 'palette.json', 'w'))
    C = {s: [mb.navy_line(mb.snap(c, P)) for c in R[s]] for s in SHEETS}
    gx, gy = CW // 2 + mb.MG, GY + mb.MG
    base = C['idle2']; items = []; F = {}; regs = {}
    for k, s in GAME.items():
        F[k] = []; regs[k] = []
        for d in range(8):
            c = C[s][d]; dx, dy = mb.register(base[d], c, 6) if s != 'idle2' else (0, 0); regs[k].append((dx, dy))
            al = c[..., 3] > 0; ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]; x0, y0 = xs[0], ys[0]
            ax, ay = gx - x0, gy - y0
            if abs(dx) <= 6 and abs(dy) <= 6: ax += dx; ay += dy
            F[k].append((c[y0:ys[-1] + 1, x0:xs[-1] + 1], int(ax), int(ay), int(x0), int(y0), int(dx), int(dy)))
            items.append(((k, d), F[k][d][0]))
    # THE EYES (idle: from what blinking changes; rage: its red): where they are, the lids (closed, half), the pupil looking left / right
    pt = []; E = {'idle': [], 'rage': []}; meta = {'br': [], 'top': [], 'eyes': []}
    def add(x0, y0, img, f):   # a patch, placed in frame f's own coordinates
        pt.append((img, int(x0 - f[3]), int(y0 - f[4]))); return len(pt) - 1
    for d in range(8):
        b = base[d]; K = C['blink'][d]; dx, dy = mb.register(b, K, 6); Kr = np.roll(K, (-dy, -dx), (0, 1))
        diff = (np.abs(b[..., :3].astype(int) - Kr[..., :3].astype(int)).sum(-1) > 120) & (b[..., 3] > 0)
        es = eyes_of(b, near=nd.binary_dilation(diff, iterations=2), n_max=NEYE[d]); f = F['idle'][d]; L = []
        for e in es:
            o = {'c': [round(e['c'][0] - f[3], 1), round(e['c'][1] - f[4], 1)]}
            o['cl'] = add(*lid_patch(b, Kr, e), f); o['hf'] = add(*lid_patch(b, Kr, e, half=True), f)
            for nm, s in (('L', -1), ('R', 1)):
                q = look_patch(b, e, s)
                if q: o[nm] = add(*q, f)
            L.append(o)
        E['idle'].append(L)
        rc = C['rage'][d]; fr = F['rage'][d]; L = []
        for e in eyes_of(rc, red=True, n_max=NEYE[d]):
            o = {'c': [round(e['c'][0] - fr[3], 1), round(e['c'][1] - fr[4], 1)]}
            for nm, s in (('L', -1), ('R', 1)):
                q = look_patch(rc, e, s)
                if q: o[nm] = add(*q, fr)
            L.append(o)
        E['rage'].append(L)
        # breathing: the mantle's split row (over the eyes, else 55% down) | how high he stands over his middle line | his eyes' height over it
        ey = [e['bb'][1] for e in es]; h = f[0].shape[0]; meta['br'].append(int(max(10, min(ey) - 3 - f[4]) if ey else int(h * .55)))
        meta['top'].append(int(f[2])); meta['eyes'].append([round(f[2] - (e['c'][1] - f[4]), 1) for e in es])
        print('dir', d, 'eyes', len(es), [o['c'] for o in E['idle'][d]], 'rage eyes', len(E['rage'][d]))
    items += [(('pt', i), q[0]) for i, q in enumerate(pt)]
    S, pos = mb.pack(items); Image.fromarray(S).save(mb.OUT + 'kraken.png', optimize=True)
    D = {'sheet': 'kraken.png', 'f': {k: [list(pos[(k, d)]) + [F[k][d][1], F[k][d][2]] for d in range(8)] for k in F}}
    D['f']['pt'] = [list(pos[('pt', i)]) + [q[1], q[2]] for i, q in enumerate(pt)]
    D['e'] = E; D.update(meta)
    J = json.load(open(mb.OUT + 'bosses.json')); J['kraken'] = D; json.dump(J, open(mb.OUT + 'bosses.json', 'w'), separators=(',', ':'))
    print('kraken', S.shape, 'MB decoded', round(S.shape[0] * S.shape[1] * 4 / 1e6, 1), 'patches', len(pt), 'regs', regs)
    return F, pt, E


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else ''
    if what == 'anchor': anchor()
    if what == 'read':
        for p in sys.argv[2:]: read(p)
        check(sys.argv[2:], 1)
    if what == 'build': build()


def check_build(z=2):
    """from what the game loads: every pose's 8 frames on their middle line; then idle S..SW with the eye patches (closed, half, look left, look right)"""
    J = json.load(open(mb.OUT + 'bosses.json'))['kraken']; S = Image.open(mb.OUT + 'kraken.png').convert('RGBA'); cw, ch = CW + 20, CH + 10
    poses = [k for k in J['f'] if k != 'pt']; rows = len(poses) + 4; c = Image.new('RGBA', (cw * 8, ch * rows), (16, 22, 48, 255))
    fr = lambda r: S.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
    def put(img, r, d, row, pts=()):
        X, Y = d * cw + cw // 2 - r[4], row * ch + GY - r[5] + 5; c.alpha_composite(img, (X, Y))
        for q in pts: c.alpha_composite(fr(J['f']['pt'][q]), (X + J['f']['pt'][q][4], Y + J['f']['pt'][q][5]))
    for i, k in enumerate(poses):
        for d in range(8): put(fr(J['f'][k][d]), J['f'][k][d], d, i)
    for j, st in enumerate(['cl', 'hf', 'L', 'R']):
        for d in range(8):
            r = J['f']['idle'][d]; put(fr(r), r, d, len(poses) + j, [e[st] for e in J['e']['idle'][d] if st in e])
    c.save(ART + '_check-build-1x.png'); c.resize((c.width * z, c.height * z), Image.NEAREST).save(ART + '_check-build-%dx.png' % z)


def strips(d=0, z=3, name=None):
    """the animation as the game puts it together for one direction: breathing (0, 1, 2 px), blink (open, half, closed, half), pupils (left, middle,
    right), and each pose; rage's pupils; game size and z x"""
    J = json.load(open(mb.OUT + 'bosses.json'))['kraken']; S = Image.open(mb.OUT + 'kraken.png').convert('RGBA')
    fr = lambda r: S.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])); br = J['br'][d]
    def frame(pose, lev=0, st=None):
        r = J['f'][pose][d]; f = fr(r); W, H = f.size; o = Image.new('RGBA', (W, H + 2))
        if lev: o.alpha_composite(f.crop((0, br, W, H)), (0, br + lev)); o.alpha_composite(f.crop((0, br, W, br + 1)).resize((W, lev + 1)), (0, br)); o.alpha_composite(f.crop((0, 0, W, br)), (0, 0))
        else: o.alpha_composite(f, (0, 0))
        for e in (J['e'].get(pose) or [[]] * 8)[d]:
            if st and st in e: q = J['f']['pt'][e[st]]; o.alpha_composite(fr(q), (q[4], q[5] + (lev if q[5] >= br else 0)))
        return o, r[4], r[5] + lev
    seq = [('idle', 0, None), ('idle', 1, None), ('idle', 2, None), ('idle', 0, 'hf'), ('idle', 0, 'cl'), ('idle', 0, 'L'), ('idle', 0, 'R'),
           ('roar', 0, None), ('hurt', 0, None), ('rage', 0, None), ('rage', 0, 'L'), ('rage', 0, 'R'), ('rageRoar', 0, None), ('strain', 0, None), ('dead', 0, None)]
    cw, ch = 230, 250; c = Image.new('RGBA', (cw * 8, ch * 2), (16, 22, 48, 255))
    for i, (p, lev, st) in enumerate(seq):
        o, ax, ay = frame(p, lev, st); c.alpha_composite(o, ((i % 8) * cw + cw // 2 - ax, (i // 8) * ch + 205 - ay))
    c.save(ART + (name or '_strip-anim-d%d-1x.png' % d)); c.resize((c.width * z, c.height * z), Image.NEAREST).save(ART + '_strip-anim-d%d-%dx.png' % (d, z))
