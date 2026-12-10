"""THE POSTMAN as a plain 2D cast outfit (10 Dec 2026, id 'postman', the Kill ending's reward: wallet.own.postman, functions/yn.js).
Source: mafia2-art/next/rewards/gen3/skin-1.png, a Nano Banana repaint of the Detective's four views on white (FRONT, BACK, LEFT, RIGHT).
  1. each view is read back on the sheet's own pixel grid (1 art pixel = 1 game pixel, no rescaling): the white is flooded in from the
     picture's edge only, each cell = the median of its middle; colours snapped to one flat palette, the darkest to the cast's navy.
  2. assets/final/postman/{front,back,left,right}.png
  3. assets/final/postman/poses/*.png + poses.json, every pose the other 2D outfits have:
       sit_*, dead, water_*, logs_*      the old drawn-pose pipeline (tools/make_poses.py: its can, its logs, its sit_side and water)
       bend_*, walk_*_0..7               drawn here from his four views (no AI): the body never moves, only the feet step,
                                         so nothing jitters and the satchel is in every frame
  Then run tools/pack_poses.py (atlas) as usual.
Run (from the game folder):  python -I tools/make_postman_skin.py"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(HERE)
os.chdir(GAME)
sys.path.insert(0, HERE)
sys.argv = sys.argv[:1]
import make_poses as mp                          # (its NAMES list is read at import: harmless)

SHEET = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'next', 'rewards', 'gen3', 'skin-1.png'))
OUT = 'assets/final/postman/'
NAVY = (1, 3, 46)                                 # the cast's line colour (detective/front.png's most common dark)
# one flat palette, measured off the sheet (k-means over the four views); every pixel snaps to the nearest
PAL = [NAVY, (34, 37, 57), (53, 55, 69), (71, 70, 96), (90, 94, 106), (124, 126, 145), (181, 192, 188), (254, 254, 222),
       (86, 37, 45), (125, 60, 48), (161, 90, 56), (215, 172, 84)]
EYE = (254, 254, 222)


def is_white(a):
    a = a.astype(int); return (a.min(-1) > 232) & (a.max(-1) - a.min(-1) < 24)


def own_grid(a, fg, lo, hi):
    """the sheet's own pixel pitch and offset (tools/make_pirate.py read_people3 / pix.own_grid)"""
    ys, xs = np.nonzero(fg); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; a = a.astype(int)
    ex = (np.abs(np.diff(a[Y0:Y1], axis=1)).sum(-1) > 60).sum(0).astype(float); ey = (np.abs(np.diff(a[:, X0:X1], axis=0)).sum(-1) > 60).sum(1).astype(float)
    def best(e):
        out = []
        for c100 in range(int(lo * 100), int(hi * 100), 5):
            c = c100 / 100; sc = max(e[np.round(np.arange(o, len(e), c)).astype(int).clip(0, len(e) - 1)].mean() for o in np.arange(0, c, .5))
            out.append((sc / max(e.mean(), 1e-6), c))
        return max(out)
    (sx, cx), (sy, cy) = best(ex), best(ey); cell = cx if sx > sy else cy
    off = lambda e: max((e[np.round(np.arange(o, len(e), cell)).astype(int).clip(0, len(e) - 1)].mean(), o) for o in np.arange(0, cell, .5))[1] + 1
    return cell, off(ex) % cell, off(ey) % cell


def read_views():
    a = np.asarray(Image.open(SHEET).convert('RGB'))
    lab, k = nd.label(is_white(a)); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    fg = ~np.isin(lab, list(edge))                                  # only white reached from outside is background
    fl, n = nd.label(nd.binary_dilation(fg, iterations=2))
    comps = sorted([(sl, i + 1) for i, sl in enumerate(nd.find_objects(fl)) if (fl[sl] == i + 1).sum() > 20000], key=lambda c: c[0][1].start)
    assert len(comps) == 4, len(comps)
    P = np.array(PAL, float); views = []
    for sl, i in comps:
        y0, y1, x0, x1 = max(0, sl[0].start - 20), sl[0].stop + 20, max(0, sl[1].start - 20), sl[1].stop + 20
        m = ((fl == i) & fg)[y0:y1, x0:x1]; sub = a[y0:y1, x0:x1]
        cell, ox, oy = own_grid(sub, m, 15, 35)
        H0, W0 = m.shape; W, H = int((W0 - ox) // cell), int((H0 - oy) // cell); g = max(1, int(cell * .3))
        s = np.zeros((H, W, 4), np.uint8)
        for y in range(H):
            ya, yb = int(round(oy + y * cell)) + g, int(round(oy + (y + 1) * cell)) - g
            for x in range(W):
                xa, xb = int(round(ox + x * cell)) + g, int(round(ox + (x + 1) * cell)) - g
                if m[ya:yb, xa:xb].mean() > .5:
                    c = np.median(sub[ya:yb, xa:xb][m[ya:yb, xa:xb]], axis=0)        # only the figure's own pixels: no white blended in
                    s[y, x, :3] = PAL[int(((P - c) ** 2).sum(1).argmin())]; s[y, x, 3] = 255
        l2, n2 = nd.label(s[..., 3] > 0)                               # one figure: crumbs off it are dropped
        if n2 > 1: s[l2 != 1 + int(np.argmax(nd.sum(s[..., 3] > 0, l2, range(1, n2 + 1))))] = 0
        views.append((mp.trim(s), round(cell, 2)))
    return views


def drop_spurs(a):
    """a pixel hanging on the silhouette by one side only (a grid-reading crumb) is dropped"""
    a = a.copy(); al = a[..., 3] > 0; h, w = al.shape
    for y in range(h):
        for x in range(w):
            if not al[y, x]: continue
            nb = sum(al[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= y + dy < h and 0 <= x + dx < w)
            if nb <= 1: a[y, x] = 0                                     # a one-pixel spur
    return a


def close_outline(a, name=''):
    """the cast's rule: the silhouette is navy all round. A coloured pixel touching the outside (or the picture's edge) is a hole in the
    outline where the grid read caught a cell's inside: it becomes navy"""
    a = a.copy(); al = a[..., 3] > 0; h, w = al.shape; fixed = []
    pad = np.pad(al, 1)
    for y in range(h):
        for x in range(w):
            if not al[y, x] or tuple(a[y, x, :3]) == NAVY: continue
            if not (pad[y, x + 1] and pad[y + 2, x + 1] and pad[y + 1, x] and pad[y + 1, x + 2]):
                a[y, x, :3] = NAVY; fixed.append((x, y))
    print(name, 'outline closed at', fixed)
    return a


# ---------- feet ----------
def feet(a):
    """the feet: the figure's bottom 2 rows (below the coat's navy hem), split into blobs"""
    h = a.shape[0]; al = a[h - 2:, :, 3] > 0
    cols = np.nonzero(al.any(0))[0]
    groups, cur = [], [cols[0]]
    for c in cols[1:]:
        if c == cur[-1] + 1: cur.append(c)
        else: groups.append(cur); cur = [c]
    groups.append(cur)
    return [(g[0], g[-1] + 1) for g in groups]


def walk_straight(a, k):
    """front/back walk, frame k of 8: the body stays exactly still; one foot lifts (it slips up behind the hem: its sole row moves up
    one, the row under it is empty), then the other. 0 and 4 = both feet down."""
    h = a.shape[0]; out = a.copy(); fs = feet(a); assert len(fs) == 2, fs
    lift = {1: 0, 2: 0, 3: 0, 5: 1, 6: 1, 7: 1}.get(k)
    if lift is not None:
        x0, x1 = fs[lift]
        up = 2 if k in (2, 6) else 1
        sole = a[h - 1, x0:x1].copy()
        out[h - 2:, x0:x1] = 0
        if up == 1: out[h - 2, x0:x1] = sole                             # 1 up: only its sole shows under the hem
        # 2 up: tucked right under the hem (the hem row stays as he drew it)
    return out


def walk_side(a, k):
    """side walk (facing right), frame k of 8: the body is still; the one drawn foot splits into a front and a back foot that
    swing apart and back (k 2 and 6 widest), the leading one lifted a row while it swings through."""
    h = a.shape[0]; out = a.copy(); fs = feet(a); x0, x1 = fs[0]
    shoe = a[h - 2, x0 + 1, :3].copy()
    spread = [0, 1, 2, 1, 0, 1, 2, 1][k]
    if spread == 0: return out
    out[h - 2:, :] = 0; W = out.shape[1]
    def foot(cx, lift):                                                  # one shoe, 5 wide: navy ends, navy sole
        for x in range(cx - 2, cx + 3):
            if not 0 <= x < W: continue
            end = x in (cx - 2, cx + 2)
            if lift: out[h - 2, x] = (*NAVY, 255) if end else (*shoe, 255)          # off the ground: only its top row, under the hem
            else: out[h - 2, x] = (*NAVY, 255) if end else (*shoe, 255); out[h - 1, x] = (*NAVY, 255)
    mid = (x0 + x1) // 2
    foot(mid - 1 - spread, False)                                       # the back foot, on the ground
    foot(mid + 1 + spread, k in (1, 5))                                 # the front one, swinging through off the ground
    return out


def bent(side, drop=2):
    """facing right, bent down (feeding the cat, reaching for logs): the coat folds 'drop' rows just above its hem (the body sinks),
    and everything above the satchel/hands band leans 1 forward (make_poses' lean: all but the lowest 6 body rows)"""
    h, w = side.shape[:2]; hem = h - 3                                  # hem = the coat's navy bottom row, the 2 foot rows under it
    b = side[np.r_[0:hem - drop, hem:h]]
    out = np.zeros((b.shape[0], w + 1, 4), np.uint8)
    top = hem - drop - 6
    out[:top, 1:] = b[:top]; out[top:, :w] = b[top:]
    return out


def logs_postman(side, navy, k):
    """make_poses.logs, but the body bends the Postman's way (his legs are only 2 rows, so the old squash did nothing)"""
    n = mp.leg_rows(side); h, w = side.shape[:2]
    bundle = mp.art(mp.LOGS, mp.LOG_COL, navy); lh, lw = bundle.shape[:2]
    body = bent(side) if k in (1, 2) else side
    bh = body.shape[0]; bal = body[..., 3] > 0
    front = int(np.nonzero(bal.any(0))[0].max())
    if k == 0:   lx, ly = front - 2, bh - lh
    elif k == 1: lx, ly = front - 3, bh - lh
    elif k == 2: lx, ly = front - 6, bh - lh - 4
    else:        lx, ly = w - lw // 2 - 2, h - n - lh - 1
    out, (ox, oy) = mp.paste(body, bundle, lx, ly)
    return out, ox


def sit_straight(a):
    """front/back seated: the legs fold under the seat: the coat sits one row lower, only the soles show"""
    return np.concatenate([a[:-2], a[-1:]], 0)


def dead(F):
    """lying on its back, head to the left (as make_poses.dead); his glowing eyes become little X's in their own glow"""
    a = F.copy(); ys, xs = np.nonzero((a[..., :3] == EYE).all(-1) & (a[..., 3] > 0))
    for x, y in zip(xs, ys):
        under = a[y, x - 1].copy() if not (a[y, x - 1, :3] == EYE).all() else a[y, x + 1].copy()
        a[y, x] = under
        for dx, dy in mp.X5:
            if a[y + dy, x + dx, 3]: a[y + dy, x + dx] = (*EYE, 255)
    return mp.trim(np.rot90(a, 1).copy())


def main():
    os.makedirs(OUT + 'poses', exist_ok=True)
    views = read_views()
    names = ('front', 'back', 'left', 'right')
    V = {}
    for nm, (s, cell) in zip(names, views):
        s = close_outline(drop_spurs(s), nm); V[nm] = s
        Image.fromarray(s).save(OUT + nm + '.png')
        print(nm, s.shape[1], 'x', s.shape[0], 'cell', cell, 'colours', len(np.unique(s[s[..., 3] > 0][:, :3], axis=0)))
    F, B, L, R = V['front'], V['back'], V['left'], V['right']
    navy = np.array(NAVY, np.uint8)
    out = {}                                                            # key -> (picture, ax)
    fm = mp.feet_mid
    out['sit_front'] = (sit_straight(F), None); out['sit_back'] = (sit_straight(B), None)
    sr = mp.sit_side(R, mp.leg_rows(R), navy); sl = mp.sit_side(L[:, ::-1].copy(), mp.leg_rows(L), navy)[:, ::-1].copy()
    out['sit_right'] = (sr, fm(R)); out['sit_left'] = (sl, sl.shape[1] - fm(L[:, ::-1]))
    out['dead'] = (dead(F), None)
    for side, Sd, flip in (('right', R, False), ('left', L, True)):
        S = Sd[:, ::-1].copy() if flip else Sd                          # every side pose is built facing right, the left one from HIS left view
        f = fm(S)
        for k in range(4):
            for kind, fn in (('water', lambda s, k: mp.water(s, navy, k)), ('logs', lambda s, k: logs_postman(s, navy, k))):
                a, ox = fn(S, k); ax = ox + f
                out[f'{kind}_{side}_{k}'] = (a[:, ::-1].copy(), a.shape[1] - ax) if flip else (a, ax)
        b = bent(S); out[f'bend_{side}'] = (b[:, ::-1].copy(), b.shape[1] - f) if flip else (b, f)
    for v, S in (('front', F), ('back', B)):
        for k in range(8): out[f'walk_{v}_{k}'] = (walk_straight(S, k), S.shape[1] / 2)
    for side, Sd, flip in (('right', R, False), ('left', L, True)):
        S = Sd[:, ::-1].copy() if flip else Sd
        for k in range(8):
            a = walk_side(S, k); out[f'walk_{side}_{k}'] = ((a[:, ::-1].copy() if flip else a), S.shape[1] / 2)
    meta = {}
    for k, (a, ax) in out.items():
        a = np.ascontiguousarray(a)
        Image.fromarray(a).save(OUT + 'poses/' + k + '.png')
        meta[k] = {'w': int(a.shape[1]), 'h': int(a.shape[0]), 'ax': round(float(ax if ax is not None else a.shape[1] / 2), 1)}
    json.dump(meta, open(OUT + 'poses/poses.json', 'w'), indent=1)
    print('poses', len(meta))


CHECK = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'next', 'rewards', 'gen4'))
BGS = ((86, 140, 86), (22, 20, 52))                                     # mid-green and navy


def sheet(rows, path, k=6, cw=44, ch=44):
    """rows of (picture, ax) laid out on cw x ch cells, feet on each cell's ground line, twice (green, navy), x k nearest"""
    W = max(len(r) for r in rows) * cw; H = len(rows) * ch; full = Image.new('RGB', (W, H * 2))
    for b, bg in enumerate(BGS):
        c = Image.new('RGBA', (W, H), (*bg, 255))
        for r, row in enumerate(rows):
            for i, (a, ax) in enumerate(row):
                im = Image.fromarray(np.ascontiguousarray(a)); x = i * cw + cw // 2 - int(round(ax)); y = r * ch + ch - 3 - im.height
                c.alpha_composite(im, (x, y))
                for gx in range(i * cw + 2, i * cw + cw - 2, 2): c.putpixel((gx, r * ch + ch - 2), (255, 255, 255, 255) if b else (0, 0, 0, 255))
        full.paste(c.convert('RGB'), (0, b * H))
    full.resize((W * k, H * 2 * k), Image.NEAREST).save(path)


def checks():
    os.makedirs(CHECK, exist_ok=True)
    ld = lambda p: np.asarray(Image.open(p).convert('RGBA'))
    vs = ('front', 'back', 'left', 'right')
    sheet([[(ld(f'assets/final/{n}/{v}.png'), ld(f'assets/final/{n}/{v}.png').shape[1] / 2) for v in vs] for n in ('postman', 'detective')],
          os.path.join(CHECK, 'postman-check.png'))
    m = json.load(open(OUT + 'poses/poses.json'))
    order = [[f'walk_{v}_{i}' for i in range(8)] for v in ('front', 'back', 'right', 'left')]
    order += [['sit_front', 'sit_back', 'sit_right', 'sit_left', 'dead', 'bend_right', 'bend_left'],
              [f'water_right_{i}' for i in range(4)] + [f'water_left_{i}' for i in range(4)],
              [f'logs_right_{i}' for i in range(4)] + [f'logs_left_{i}' for i in range(4)]]
    assert sorted(sum(order, [])) == sorted(m), set(m) ^ set(sum(order, []))
    sheet([[(ld(OUT + 'poses/' + k + '.png'), m[k]['ax']) for k in row] for row in order], os.path.join(CHECK, 'postman-poses.png'))


if __name__ == '__main__':
    main()
    checks()
