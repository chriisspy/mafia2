"""THE CAMP'S PEOPLE (24 Dec 2026, minecamp.js): the quartermaster, the cook and the old miner of the safe room off level 15 of the mine.
Made the way the town's people were (tools/make_npcs.py): Nano Banana 3 repaints a character's four views (front, back, left, right) as the new person on the same
pixel grid (../mafia2-art/camp/raw/<id>.png, 8192 x 2048); here every view is read back on that grid, snapped to one palette per person, given the cast's feet
(people_feet.py) and packed. The cook's stirring (../mafia2-art/camp/raw/stir.png, four times the right view) is read the same way.
  python -I tools/make_camp_people.py anchor -> ../mafia2-art/camp/_anchor-stir.png
  python -I tools/make_camp_people.py        -> assets/npc/camp-<id>.png + assets/npc/camp.json + ../mafia2-art/camp/_check.png"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); os.chdir(GAME); sys.path.insert(0, HERE)
ART = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'camp')); argv = sys.argv[1:]; sys.argv = sys.argv[:1]
import make_postman_skin as ps
import people_feet as pf
NAVY = ps.NAVY; VIEWS = ('front', 'back', 'left', 'right'); IDS = ('quarter', 'cook', 'oldminer'); LADLE = 26
def back_(a):
    a = a.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ((a.min(-1) > 232) & (a.max(-1) - a.min(-1) < 24)) | ((g > r + 70) & (g > b + 70))
ps.is_white = back_

def palette(path, n=40):
    a = np.asarray(Image.open(path).convert('RGB')).reshape(-1, 3); a = a[~back_(a)].astype(float); a = a[::max(1, len(a) // 60000)]; a = a[a.sum(1) > 90]
    a = a[~((a[:, 1] > a[:, 0] + 25) & (a[:, 1] > a[:, 2] + 25))]      # the green ground's fringe is nobody's colour
    rng = np.random.default_rng(7); c = a[rng.choice(len(a), n, replace=False)]
    for _ in range(25):
        lab = ((a[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for k in range(n):
            if (lab == k).any(): c[k] = a[lab == k].mean(0)
    return [NAVY] + [tuple(int(round(v)) for v in k) for k in c]

def straight(a, y0, y1, n, d):
    """the face looks straight at you (the repaint had turned it a little): the face moves d to the left, the n outer columns of the right side are the left side's, mirrored"""
    o = a.copy(); w = a.shape[1]
    for y in range(y0, y1):
        o[y, n:w - n] = a[y, n + d:w - n + d]
        for x in range(n): o[y, w - 1 - x] = a[y, x]
    return o
def helmet(a, y1=11, lamp=(3, 9, 11, 17)):
    """the old miner's helmet: its left half on both sides, the lamp in the middle"""
    o = a.copy(); w = a.shape[1]
    for y in range(y1):
        for x in range(w // 2): o[y, w - 1 - x] = a[y, x]
    t, b, l, r = lamp; n = (w - (r - l)) // 2; o[t:b, n:n + r - l] = a[t:b, l:r]
    return o

def read(g):
    small = os.path.join(ART, 'raw', '_' + g + '-4k.png'); Image.open(os.path.join(ART, 'raw', g + '.png')).convert('RGB').resize((4096, 1024), Image.BOX).save(small)
    ps.SHEET = small; ps.PAL = palette(small); V = {}
    for nm, (s, cell) in zip(VIEWS, ps.read_views()): V[nm] = ps.close_outline(ps.drop_spurs(s), g + ' ' + nm); print(g, nm, V[nm].shape[1], 'x', V[nm].shape[0], 'cell', cell)
    return V
def people():
    P = {g: read(g) for g in IDS}
    P['cook']['front'] = straight(P['cook']['front'], 10, 21, 5, 2)
    P['oldminer']['front'] = helmet(straight(P['oldminer']['front'], 11, 21, 6, 2))
    return P
if __name__ == '__main__':
    P = people()
    if 'look' in argv:
        ps.sheet([[(P[g][v], P[g][v].shape[1] / 2) for v in VIEWS] for g in IDS] + [[(pf.refeet(P[g][v], v), P[g][v].shape[1] / 2) for v in VIEWS] for g in IDS], os.path.join(ART, '_look.png'), k=6, cw=32, ch=40); sys.exit()
    if 'anchor' in argv:
        a = np.full((1024, 4096, 3), (0, 255, 0), np.uint8); v = P['cook']['right']; h, w = v.shape[:2]
        for i in range(4):
            for y in range(h):
                for x in range(w):
                    if v[y, x, 3]: X = i * 1024 + (28 - w // 2 + x) * 16; Y = (56 - h + y) * 16; a[Y:Y + 16, X:X + 16] = v[y, x, :3]
        Image.fromarray(a).save(os.path.join(ART, '_anchor-stir.png')); sys.exit()
    # ---------- the cook stirs: the arm and the ladle of the painted frames, on his own right view ----------
    K = 16; raw = np.asarray(Image.open(os.path.join(ART, 'raw', 'stir.png')).convert('RGB').resize((4096, 1024), Image.BOX)); ref = P['cook']['right']; h, w = ref.shape[:2]
    pal = np.array(sorted({tuple(int(v) for v in c[:3]) for c in ref.reshape(-1, 4) if c[3]}) + [(96, 54, 30), (142, 86, 46), (184, 124, 70)], float); STIR = []
    for i in range(4):
        cell = raw[:, i * 1024:(i + 1) * 1024].astype(float); best = None
        for oy in range(0, K, 2):
            for ox in range(0, K, 2):
                b = cell[oy:oy + 1008, ox:ox + 1008].reshape(63, K, 63, K, 3); v = b.std(axis=(1, 3)).mean()
                if best is None or v < best[0]: best = (v, oy, ox)
        _, oy, ox = best; b = cell[oy:oy + 1008, ox:ox + 1008].reshape(63, K, 63, K, 3)[:, 4:12, :, 4:12]; px = np.median(b.transpose(0, 2, 1, 3, 4).reshape(63, 63, 64, 3), axis=2)
        fg = ~back_(px); a = np.zeros((63, 63, 4), np.uint8)
        for y, x in zip(*np.nonzero(fg)): a[y, x] = (*[int(v) for v in pal[((pal - px[y, x]) ** 2).sum(1).argmin()]], 255)
        T = ref[:15].astype(float); m = T[..., 3] > 0; at = None
        for y in range(63 - h + 1):
            for x in range(63 - w + 1):
                W = a[y:y + 15, x:x + w].astype(float); d = (np.abs(W[..., :3] - T[..., :3]).sum(2) * m).sum() + 200 * (m & (W[..., 3] == 0)).sum()
                if at is None or d < at[0]: at = (d, x, y)
        _, hx, hy = at; f = np.zeros((h, w + 16, 4), np.uint8); src = a[hy:hy + h, hx:hx + w + 16]; f[:src.shape[0], :src.shape[1]] = src
        f[:16, :w] = ref[:16]                                          # the head is his own, still as stone
        print('stir', i, 'at', hx, hy, 'size', f.shape); STIR.append(f)
    # the sheets
    META = {}
    for g in IDS:
        V = {v: pf.refeet(P[g][v], v) for v in VIEWS}; out = {v: (V[v], V[v].shape[1] / 2) for v in VIEWS}
        for v in VIEWS: out['sit_' + v] = (V[v][:-2], V[v].shape[1] / 2)
        if g == 'cook':
            legs = V['right']; 
            for i, f in enumerate(STIR):
                o = np.zeros((legs.shape[0], f.shape[1], 4), np.uint8); n = h - 4; o[:n] = f[:n]; o[n:, :w] = legs[n:]      # his feet are the cast's
                xs = np.nonzero(o[..., 3].any(0))[0]; o = o[:, :xs.max() + 1]; out[f'stir_{i}'] = (o, w / 2)      # in 3D the pot itself hides the end of the ladle
                o = o.copy(); o[LADLE:, w - 1:] = 0; out[f'stirf_{i}'] = (o, w / 2)      # ?flat: it ends in the stew
        cw = max(a.shape[1] for a, _ in out.values()) + 1; ch = max(a.shape[0] for a, _ in out.values()) + 1; sheet = Image.new('RGBA', (cw * 6, ch * ((len(out) + 5) // 6))); m = {}
        for i, (k, (a, ax)) in enumerate(out.items()):
            x, y = (i % 6) * cw, (i // 6) * ch; sheet.alpha_composite(Image.fromarray(np.ascontiguousarray(a)), (x, y)); m[k] = [x, y, int(a.shape[1]), int(a.shape[0]), round(float(ax), 1)]
        sheet.save(f'assets/npc/camp-{g}.png'); META[g] = m
        P[g] = [out[k] for k in out]
    json.dump(META, open('assets/npc/camp.json', 'w'), separators=(',', ':'))
    ld = lambda p: np.asarray(Image.open(p).convert('RGBA'))
    ps.sheet([P[g] for g in IDS] + [[(ld(f'assets/final/{c}/front.png'), 11) for c in ('mechanic', 'detective', 'ponytail', 'pinkbob')]], os.path.join(ART, '_check.png'), k=5, cw=42, ch=42)
