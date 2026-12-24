"""THE GOLD HOARDER (24 Dec 2026), who lives in the chest at the bottom of the mine. Made like the town's people (tools/make_npcs.py): Nano Banana 3 repainted Walt's four views
(../mafia2-art/mine/hoarder/views-a.png), then his own front four times over, once per pose (poses-*.png). Read back on the sheets' own grid, one palette for all of him.
  python -I tools/make_hoarder.py base   -> ../mafia2-art/mine/hoarder/base-*.png   (his four views at game size)
  python -I tools/make_hoarder.py        -> assets/mine/hoarder/hoarder.png + hoarder.json + ../mafia2-art/mine/hoarder/_check.png"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); os.chdir(GAME); sys.path.insert(0, HERE)
ART = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'mine', 'hoarder')); argv = sys.argv[1:]; sys.argv = sys.argv[:1]
import make_postman_skin as ps, people_feet as pf
NAVY = ps.NAVY
def palette(paths, n=44):
    a = np.concatenate([np.asarray(Image.open(p).convert('RGB')).reshape(-1, 3)[::7] for p in paths]).astype(float)
    a = a[~((a.min(1) > 232) & (a.max(1) - a.min(1) < 24))]; a = a[a.sum(1) > 150]; a = a[::max(1, len(a) // 60000)]; rng = np.random.default_rng(7); c = a[rng.choice(len(a), n, replace=False)]
    for _ in range(25):
        lab = ((a[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for k in range(n):
            if (lab == k).any(): c[k] = a[lab == k].mean(0)
    return [NAVY] + [tuple(int(round(v)) for v in k) for k in c] + [(255, 216, 94), (226, 162, 46), (255, 246, 192)]
def small(p):
    q = p[:-4] + '-4k.png'; Image.open(p).convert('RGB').resize((4096, 1024), Image.BOX).save(q); return q
if 'base' in argv:
    q = small(os.path.join(ART, 'views-a.png')); ps.SHEET = q; ps.PAL = palette([q])
    for nm, (s, cell) in zip(('front', 'back', 'left', 'right'), ps.read_views()):
        a = ps.close_outline(ps.drop_spurs(s), nm); print(nm, a.shape, cell); Image.fromarray(a).save(os.path.join(ART, f'base-{nm}.png'))
    sys.exit()
K = 24; CW, CH, AX = 44, 44, 22                                      # every pose on one canvas: feet on the last row, his middle at 22
P = None
def cells(sheet):
    """the four poses of a sheet, read on the anchor's own grid (24 px a dot, his 24 dot wide front in the middle of each quarter)"""
    global P
    q = small(os.path.join(ART, sheet)); a = np.asarray(Image.open(q).convert('RGB')); out = []
    lab, _ = ps.nd.label(ps.is_white(a)); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0); fg = ~np.isin(lab, list(edge)); pal = np.array(P, float)
    for i in range(4):
        x0 = int(4096 * (i + .5) / 4 - 12 * K) // K * K - (AX - 12) * K; s = np.zeros((CH, CW, 4), np.uint8)
        for y in range(CH):
            ya = 1024 - 24 - (CH - y) * K
            if ya < 0: continue
            for x in range(CW):
                xa = x0 + x * K; m = fg[ya + 6:ya + K - 6, xa + 6:xa + K - 6]; c = a[ya + 6:ya + K - 6, xa + 6:xa + K - 6]
                if m.size and m.mean() > .5 and not (np.median(c[m], axis=0).min() > 225):
                    s[y, x] = (*P[int(((pal - np.median(c[m], axis=0)) ** 2).sum(1).argmin())], 255)
        l2, n2 = ps.nd.label(s[..., 3] > 0); big = 1 + int(np.argmax(ps.nd.sum(s[..., 3] > 0, l2, range(1, n2 + 1)))); s[l2 != big] = 0
        out.append(ps.close_outline(ps.drop_spurs(s), f'{sheet} {i}'))
    return out
def on(im, ax=None):
    a = np.asarray(im.convert('RGBA')) if isinstance(im, Image.Image) else im; o = np.zeros((CH, CW, 4), np.uint8); x = AX - (12 if ax is None else ax); o[CH - a.shape[0]:, x:x + a.shape[1]] = a; return o
P = palette([small(os.path.join(ART, n)) for n in ('views-a.png', 'poses-1a.png', 'poses-1b.png', 'poses-2a.png', 'poses-2b.png')], 56)
A1, B1, A2, B2 = (cells(n) for n in ('poses-1a.png', 'poses-1b.png', 'poses-2a.png', 'poses-2b.png'))
V = {v: np.asarray(Image.open(os.path.join(ART, f'b-{v}.png')).convert('RGBA')).copy() for v in ('front', 'back', 'left', 'right')}
F = on(V['front'])
if 'look' in argv:
    r = [F] + A1 + B1 + A2 + B2; o = Image.new('RGBA', (9 * 45 * 5, 2 * 45 * 5), (90, 110, 90, 255))
    for i, a in enumerate(r): o.alpha_composite(Image.fromarray(a).resize((CW * 5, CH * 5), 0), (i % 9 * 225, i // 9 * 225))
    o.convert('RGB').save(os.path.join(ART, '_look.png')); sys.exit()
NV = (*NAVY, 255); hx = lambda h: (*(int(h[i:i + 2], 16) for i in (0, 2, 4)), 255)
def part(dst, src, x0, y0, x1, y1):
    d = dst.copy(); d[y0:y1, x0:x1] = src[y0:y1, x0:x1]; return d
# ---- his feet: like the cast's own (people_feet.py), the same under every pose ----
def feet(a, view='front'):
    ys, xs = np.nonzero(a[..., 3] > 0); x0, x1, y0 = xs.min(), xs.max() + 1, ys.min(); b = pf.refeet(a[y0:, x0:x1].copy(), view); o = np.zeros_like(a); h, w = b.shape[:2]; o[CH - h:, x0:x0 + w] = b; return o
LEG, HEM = CH - 4, 39                                               # his new legs are a dot longer: the lowest dot of the coat goes, so he stays 34 high
def hem(a):
    b = a.copy(); b[1:HEM + 1] = a[:HEM]; b[0] = 0; return b
Ff = feet(hem(F))
def stand(a):
    b = a.copy(); b[HEM:CH - 4] = a[HEM + 1:CH - 3]; b[LEG:] = Ff[LEG:]; return b
# ---- the crown, mended: drawn dot by dot like its icon (mafia2-art/mine/icons_more.py) ----
CR = ['Y....Y....g', 'YG..YGg..Gg', 'YGgYGGGgGgo', 'YGGGGTGGggo', 'YGGGGRGGggo', 'GRrGGGGBbgo', 'oggggggggoo']; CP = dict(Y=hx('ffe98a'), W=hx('fff6c0'), G=hx('ffd85e'), g=hx('e2a22e'), o=hx('b9721d'), n=hx('a86a1c'), T=hx('ff9a94'), R=hx('f7423b'), r=hx('a11d2c'), B=hx('46daff'), b=hx('2b7dc4'))
def crown(a, x0=16, y0=6):
    a = part(a, F, 13, 0, 30, 12); px = {(x + x0, y + y0): CP[c] for y, r in enumerate(CR) for x, c in enumerate(r) if c != '.'}
    for x, y in list(px):
        for q in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if q not in px and (q[1] < y0 + 6 or not a[q[1], q[0], 3]) and q[1] < y0 + 7: a[q[1], q[0]] = NV
    for (x, y), c in px.items(): a[y, x] = c
    return a
def breathe(a, y=33):
    """one breath out: all above his belt sinks a dot"""
    b = a.copy(); b[1:y + 1] = a[0:y]; b[0] = 0; return b
def blink(a):
    """eyes shut: skin over the upper dots, one dark line"""
    b = a.copy(); ys, xs = np.nonzero((a[21:26, 17:32, :3].astype(int).sum(-1) < 90) & (a[21:26, 17:32, 3] > 0)); ys += 21; xs += 17
    keep = [(y, x) for y, x in zip(ys, xs) if x < 31 and b[y, x + 1, 3] and b[y, x - 1, 3] and x > 17]
    if not keep: return b
    lo = max(y for y, x in keep)
    for y, x in keep:
        if y < lo: b[y, x] = b[y - 0, 24] if False else (*a[20, 23, :3], 255)
    return b
FR = {}
base = stand(F); mouth = (18, 26, 28, 31)
talkA, grin = part(base, A1[0], *mouth), part(base, B1[1], *mouth)
FR['front'] = base
for v in ('back', 'left', 'right'): FR[v] = feet(hem(on(V[v], V[v].shape[1] // 2)), v)
FR['idle_0'] = base; FR['idle_1'] = breathe(base); FR['idle_2'] = blink(base)
FR['talk_0'] = talkA; FR['talk_1'] = breathe(part(base, B1[0], *mouth)); FR['talk_2'] = grin
FR['point_0'] = stand(B1[1]); FR['point_1'] = part(FR['point_0'], A1[0], *mouth)
FR['hug_0'] = stand(B1[2]); FR['hug_1'] = breathe(FR['hug_0'], 36); FR['grumpy_0'] = stand(B1[3]); FR['grumpy_1'] = breathe(FR['grumpy_0'])
smile = part(base, A2[0], *mouth)
FR['crown_0'] = crown(smile); FR['crown_1'] = breathe(FR['crown_0']); FR['crown_2'] = crown(blink(smile)); FR['crown_talk_0'] = crown(talkA); FR['crown_talk_1'] = crown(grin)
FR['cheer_0'] = crown(stand(A2[1])); FR['cheer_1'] = crown(stand(B2[1]))
yawn, yawn2, rim = stand(B2[2]), stand(A2[2]), stand(B2[3])
# ---- out of the chest: cut off at the bottom, that line lies on the chest's rim ----
cut = lambda a, y: np.concatenate([np.zeros((CH - y, CW, 4), np.uint8), a[:y]])
FR['climb_0'] = cut(base, 18); FR['climb_1'] = cut(blink(base), 26); FR['climb_2'] = cut(base, 26); FR['climb_3'] = cut(rim, 37); FR['climb_4'] = cut(blink(rim), 37); FR['climb_5'] = cut(yawn2, 38); FR['climb_6'] = yawn; FR['climb_7'] = yawn2; FR['climb_8'] = base
FR['rim_0'] = rim; FR['rim_1'] = blink(rim)
for v in ('front', 'back', 'left', 'right'):
    a = FR[v]; ys, xs = np.nonzero(a[..., 3] > 0); x0, x1, y0 = xs.min(), xs.max() + 1, ys.min()
    try: W = pf.steps(hem(F if v == 'front' else on(V[v], V[v].shape[1] // 2))[y0 + 1:, x0:x1].copy(), v)
    except Exception as e: print('steps', v, e); W = [a[y0:, x0:x1]] * 8
    for k, b in enumerate(W): o = np.zeros_like(a); h, w = b.shape[:2]; o[CH - h:, x0:x0 + w] = b; FR[f'walk_{v}_{k}'] = o
ANIM = {'idle': [['idle_0', 1400], ['idle_1', 700], ['idle_0', 900], ['idle_2', 130], ['idle_0', 500], ['idle_1', 700]], 'talk': [['talk_0', 150], ['idle_0', 110], ['talk_1', 170], ['talk_2', 160], ['idle_0', 120], ['talk_0', 130], ['talk_2', 170]], 'point': [['point_0', 320], ['point_1', 260]],
        'hug': [['hug_0', 800], ['hug_1', 500]], 'grumpy': [['grumpy_0', 1200], ['grumpy_1', 700]], 'crown': [['crown_0', 1400], ['crown_1', 700], ['crown_0', 700], ['crown_2', 130]], 'crown_talk': [['crown_talk_0', 160], ['crown_0', 120], ['crown_talk_1', 170]], 'cheer': [['cheer_0', 180], ['cheer_1', 180]],
        'climb': [['climb_0', 260], ['climb_1', 300], ['climb_2', 900], ['climb_3', 700], ['climb_4', 140], ['climb_3', 260], ['climb_5', 200], ['climb_6', 420], ['climb_7', 420], ['climb_8', 200]]}
OUT = 'assets/mine/hoarder/'; os.makedirs(OUT, exist_ok=True); keys = list(FR); N = 9; pack = {}; m = {}; tr = {}
for k in keys:
    a = FR[k]; ys, xs = np.nonzero(a[..., 3] > 0); tr[k] = (a[ys.min():, xs.min():xs.max() + 1], AX - xs.min())
cw, ch = max(t.shape[1] for t, _ in tr.values()) + 1, max(t.shape[0] for t, _ in tr.values()) + 1; S = Image.new('RGBA', (cw * N, ch * -(-len(keys) // N)))
for i, k in enumerate(keys):
    t, ax = tr[k]; x, y = i % N * cw, i // N * ch; S.alpha_composite(Image.fromarray(np.ascontiguousarray(t)), (x, y)); m[k] = [x, y, int(t.shape[1]), int(t.shape[0]), float(ax)]
S.save(OUT + 'hoarder.png', optimize=True); json.dump({'hoarder': m, 'anim': ANIM}, open(OUT + 'hoarder.json', 'w'), separators=(',', ':'))
Z = 6; show = [k for k in keys if not k.startswith('walk_')] + ['walk_front_2', 'walk_right_2', 'walk_left_2', 'walk_back_2']; o = Image.new('RGBA', (N * 40 * Z, -(-(len(show) + 2) // N) * 46 * Z), (90, 110, 90, 255))
for i, k in enumerate(show):
    t, ax = tr[k]; im = Image.fromarray(np.ascontiguousarray(t)); o.alpha_composite(im.resize((im.width * Z, im.height * Z), 0), (int((i % N * 40 + 20 - ax) * Z), (i // N * 46 + 45 - im.height) * Z))
for j, c in enumerate(('farmer', 'king')):
    im = Image.open(f'assets/final/{c}/front.png').convert('RGBA'); i = len(show) + j; o.alpha_composite(im.resize((im.width * Z, im.height * Z), 0), ((i % N * 40 + 6) * Z, (i // N * 46 + 45 - im.height) * Z))
o.convert('RGB').save(os.path.join(ART, '_check.png')); print(S.size, cw, ch, len(keys), show)
