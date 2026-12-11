"""THE TOWN PEOPLE AT WORK (11 Dec 2026, his word: "make the animations be actual proper art").
Gus chops, Nell waters, Mabel sweeps, Barnaby fishes. Made like their skins (tools/make_npcs.py): an anchor = the person's own right view four
times on white at 16 px a game pixel (../mafia2-art/npcs/poses/_anchor-<id>.png); Nano Banana 3 repaints each copy as one frame of the job
(../mafia2-art/npcs/poses/raw/<id>.png, 8192 x 2048). Here each frame is read back on its own pixel grid, snapped to the person's palette
(+ the tool's own colours), and lined up on the body by matching the head against the skin's right view.
  python -I tools/make_npc_work.py   -> assets/npc/<id>-work.png, assets/npc/work.json, assets/npc/barnaby-fish.png (9 cells of 64, like
                                        assets/fishing/rods/*-side.png) and ../mafia2-art/npcs/poses/_check.png"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); os.chdir(GAME)
ART = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'npcs', 'poses'))
NAVY = (1, 3, 46); K = 16
JOBS = {'gus': 'chop', 'nell': 'water', 'mabel': 'sweep', 'barnaby': 'fish'}
META = json.load(open('assets/npc/npcs.json'))


def grid_read(cell):
    """one 1024 x 1024 frame -> game pixels: the grid offset with the flattest blocks, then each block's middle colour"""
    a = cell.astype(float); best = None
    for oy in range(0, K, 2):
        for ox in range(0, K, 2):
            b = a[oy:oy + (1024 - K) // K * K, ox:ox + (1024 - K) // K * K]
            h, w = b.shape[0] // K, b.shape[1] // K
            v = b.reshape(h, K, w, K, 3).std(axis=(1, 3)).mean()
            if best is None or v < best[0]: best = (v, oy, ox)
    _, oy, ox = best
    b = a[oy:oy + (1024 - K) // K * K, ox:ox + (1024 - K) // K * K]; h, w = b.shape[0] // K, b.shape[1] // K
    return np.median(b.reshape(h, K, w, K, 3)[:, 4:12, :, 4:12].reshape(h, 8, w, 8, 3).transpose(0, 2, 1, 3, 4).reshape(h, w, 64, 3), axis=2)


def cut(px):
    """white reached from the edge = background"""
    white = (px.min(2) > 225) & ((px.max(2) - px.min(2)) < 30)
    lab, _ = nd.label(white); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    return ~np.isin(lab, list(edge))


def snap(px, fg, pal):
    """each pixel -> the person's own colour when one is near, else one of a few new flat colours (the tool's)"""
    P = np.array(list(pal) + [NAVY], float); out = np.zeros(px.shape[:2] + (4,), np.uint8); far = []
    for y, x in zip(*np.nonzero(fg)):
        c = px[y, x]
        d = ((P - c) ** 2).sum(1); i = d.argmin()
        if d[i] < 38 ** 2: out[y, x] = tuple(int(v) for v in P[i]) + (255,)
        else: far.append((y, x))
    if far:
        C = np.array([px[y, x] for y, x in far]); n = min(7, len(C)); rng = np.random.default_rng(3); cen = C[rng.choice(len(C), n, replace=False)].copy()
        for _ in range(20):
            lab = ((C[:, None] - cen[None]) ** 2).sum(2).argmin(1)
            for k in range(n):
                if (lab == k).any(): cen[k] = C[lab == k].mean(0)
        for (y, x), k in zip(far, lab): out[y, x] = tuple(int(round(v)) for v in cen[k]) + (255,)
    return out


def find_head(fr, ref):
    """where the skin's own head (the top of its right view) sits in this frame -> (x, y) of the view's top left"""
    hh = min(15, ref.shape[0] // 2); T = ref[:hh].astype(float); m = T[..., 3] > 0; best = None
    for y in range(0, fr.shape[0] - ref.shape[0] + 1):
        for x in range(0, fr.shape[1] - ref.shape[1] + 1):
            W = fr[y:y + hh, x:x + ref.shape[1]].astype(float)
            d = (np.abs(W[..., :3] - T[..., :3]).sum(2) * m).sum() + 200 * (m & (W[..., 3] == 0)).sum()
            if best is None or d < best[0]: best = (d, x, y)
    return best[1], best[2]


def frames(g):
    raw = np.asarray(Image.open(os.path.join(ART, 'raw', g + '.png')).convert('RGB').resize((4096, 1024), Image.BOX))
    sh = np.asarray(Image.open(f'assets/npc/{g}.png').convert('RGBA')); x, y, w, h, _ = META[g]['right']; ref = sh[y:y + h, x:x + w]; new = None
    old = os.path.join(ART, f'_{g}-old-skin.png')                    # (11 Dec, his word: "what happened to the lumberjacks details in his face and beard? use this one") the job frames were painted from
    if os.path.exists(old):                                          # the plainer skin: they are read against THAT one, then every pixel still equal to it takes the new skin's pixel
        new = ref; sh = np.asarray(Image.open(old).convert('RGBA')); ref = sh[y:y + h, x:x + w]; assert ref.shape == new.shape
    pal = sorted({tuple(int(v) for v in c[:3]) for c in sh.reshape(-1, 4) if c[3] > 0})
    out = []
    for i in range(4):
        px = grid_read(raw[:, i * 1024:(i + 1) * 1024]); fg = cut(px)
        lab, n = nd.label(fg)                                         # crumbs away from the figure go
        if n > 1:
            sz = nd.sum(fg, lab, range(1, n + 1)); keep = [k + 1 for k, s in enumerate(sz) if s >= 12]; fg = np.isin(lab, keep)
        a = snap(px, fg, pal); hx, hy = find_head(a, ref)
        if new is not None:
            win = a[hy:hy + h, hx:hx + w]; same = (ref[..., 3] > 0) & (win == ref).all(2); win[same] = new[same]; print(g, i, 'took the new skin on', int(same.sum()), 'of', int((ref[..., 3] > 0).sum()))
        top = a[:hy, hx:hx + w]; top[(top[..., :3].min(2) > 170) & (top[..., 3] > 0)] = 0   # a pale crumb sitting on the hat
        ys, xs = np.nonzero(a[..., 3]); x0, x1, y0 = xs.min(), xs.max() + 1, ys.min(); y1 = max(ys.max() + 1, hy + h)
        b = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); b[:a[y0:y1, x0:x1].shape[0]] = a[y0:y1, x0:x1]
        out.append({'img': b, 'ax': hx + w / 2 - x0, 'foot': hy + h - y0, 'raw': a})
        print(g, i, 'size', b.shape[1], 'x', b.shape[0], 'head at', hx - x0, hy - y0, 'feet', hy + h - y0)
    return out


def rod_tip(f):
    """the far end of the rod: the brown pixel furthest from his hands"""
    a = f['img'].astype(int); r, gg, b = a[..., 0], a[..., 1], a[..., 2]
    brown = (a[..., 3] > 0) & (r > gg + 25) & (gg > b + 10) & (r > 90) & (r < 215)
    ys, xs = np.nonzero(brown); cx, cy = f['ax'], f['foot'] - 12; k = ((xs - cx) ** 2 + (ys - cy) ** 2).argmax()
    return [int(round(xs[k] - f['ax'])), int(ys[k] - f['foot'])]


W = {}; rows = []
for g, job in JOBS.items():
    F = frames(g); rows.append(F)
    if job == 'fish':
        order = [0, 0, 3, 3, 1, 1, 1, 2, 0]                           # the lake's cells: 0 holds, 1-6 swings back, 7 the cast, 8 waits (fishing.js, sheetOf)
        sheet = Image.new('RGBA', (64 * 9, 64)); tips = []
        for c, k in enumerate(order):
            f = F[k]; im = Image.fromarray(f['img']); cell = Image.new('RGBA', (64, 64)); cell.alpha_composite(im, (32 - int(round(f['ax'])), 56 - f['foot'] + 1)) if 32 - int(round(f['ax'])) >= 0 else cell.paste(im, (32 - int(round(f['ax'])), 56 - f['foot'] + 1)); sheet.paste(cell, (c * 64, 0)); t = rod_tip(f); tips.append([max(-31, min(31, t[0])), t[1]])   # each frame stays inside its own cell (the cast's long rod spilled into the next one: his catch, a stray mark beside him)
        sheet.save('assets/npc/barnaby-fish.png'); W[g] = {'tips': tips}; print('tips', tips); continue
    cw = max(f['img'].shape[1] for f in F) + 1; ch = max(f['img'].shape[0] for f in F) + 1
    sheet = Image.new('RGBA', (cw * 4, ch)); m = {}
    for i, f in enumerate(F):
        b = f['img'][:f['foot']]                                       # nothing hangs below the feet line
        sheet.alpha_composite(Image.fromarray(np.ascontiguousarray(b)), (i * cw, 0)); m[f'{job}_right_{i}'] = [i * cw, 0, int(b.shape[1]), int(b.shape[0]), round(float(f['ax']), 1)]
    sheet.save(f'assets/npc/{g}-work.png'); W[g] = m
json.dump(W, open('assets/npc/work.json', 'w'), separators=(',', ':'))
chk = Image.new('RGBA', (4 * 64 * 6, len(rows) * 64 * 6), (120, 150, 120, 255))
for r, F in enumerate(rows):
    for i, f in enumerate(F):
        im = Image.fromarray(f['img']); im = im.resize((im.width * 6, im.height * 6), Image.NEAREST)
        chk.alpha_composite(im, (i * 384 + 192 - int(round(f['ax'] * 6)), r * 384 + 336 - f['foot'] * 6))
chk.save(os.path.join(ART, '_check.png')); print('done')
