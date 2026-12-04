"""THE PIRATE QUEST'S REWARDS (2 Dec 2026, batch 6): the Captain's Cabin and the Brinekin skin. CONCEPTS ONLY so far: he picks before anything is built.

  python -I tools/make_loot.py anchors      the pictures Nano Banana Pro edits (real game art at true size, on white):
                                            mafia2-art/loot/_anchor-cabin.png   his plain base hut (152 x 152, the one the Temple Cabin was made from) at 6x
                                            mafia2-art/loot/_anchor-skin.png    the Forest Warden's own SIDE, FRONT and BACK pictures (24 x 32) at 10x, TOP slot empty
  python -I tools/make_loot.py concepts     each concept read back on the AI's own pixel grid, snapped to a flat palette, at GAME SIZE:
                                            cabins -> the game's 116 x 154 hut frame, next to a real hut (concepts/_check-cabins.png)
                                            skins  -> each of the four views at the Warden's size, next to the Warden (concepts/_check-skins.png)

Raw concepts (Higgsfield, asked for Nano Banana Pro, came back nano_banana_2; kept as they came): mafia2-art/loot/concepts/cabin-a.png, cabin-b.png,
skin-a.png (Brinekin Knight), skin-b.png (Brinekin Crab), skin-c.png (Tide Lord; skin-c-first.png = the first try: too tall, grass, two top views).
Nothing here writes into assets/ yet.
"""
import math, os, sys
from collections import deque
import numpy as np
from PIL import Image

ART = os.path.join('..', 'mafia2-art', 'loot')
CON = os.path.join(ART, 'concepts')
BASE_HUT = os.path.join('..', 'mafia2-art', 'quest', 'reward', 'base-cabin.png')
BASE_BOX = (10, 11, 106, 147)        # where every one of his huts sits in the 116 x 154 frame (tools/make_temple_cabin.py)
WARDEN = 'assets/final/stag'


def anchors():
    os.makedirs(CON, exist_ok=True)
    hut = Image.open(BASE_HUT).convert('RGBA')
    a = Image.new('RGBA', (1024, 1024), (255, 255, 255, 255))
    big = hut.resize((hut.width * 6, hut.height * 6), Image.NEAREST)
    a.alpha_composite(big, ((1024 - big.width) // 2, (1024 - big.height) // 2))
    a.convert('RGB').save(os.path.join(ART, '_anchor-cabin.png'))
    # the skin: four slots in a row, TOP SIDE FRONT BACK (the sprite-stacking skill's order). The Warden fills SIDE, FRONT, BACK at 10x
    s = Image.new('RGBA', (1920, 1080), (255, 255, 255, 255))
    for i, v in enumerate((None, 'left', 'front', 'back')):
        if not v: continue
        im = Image.open(f'{WARDEN}/{v}.png').convert('RGBA'); im = im.resize((im.width * 10, im.height * 10), Image.NEAREST)
        s.alpha_composite(im, (i * 480 + (480 - im.width) // 2, 760 - im.height))
    s.convert('RGB').save(os.path.join(ART, '_anchor-skin.png'))
    print('anchors written')


def shrink(a, W, H):
    h, w = a.shape[:2]; out = np.zeros((H, W, 3), int)
    for y in range(H):
        y0 = int((y + .3) * h / H); y1 = max(y0 + 1, int((y + .7) * h / H))
        for x in range(W):
            x0 = int((x + .3) * w / W); x1 = max(x0 + 1, int((x + .7) * w / W))
            out[y, x] = np.median(a[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    return out


def bg_mask(s):
    """white (or near-white) that reaches the picture's edge is background; white inside the thing stays"""
    white = (s.min(2) > 226) & (s.max(2) - s.min(2) < 20)
    H, W = white.shape; bg = np.zeros(white.shape, bool); q = deque()
    for x in range(W): q.extend(((0, x), (H - 1, x)))
    for y in range(H): q.extend(((y, 0), (y, W - 1)))
    while q:
        y, x = q.popleft()
        if not (0 <= y < H and 0 <= x < W) or bg[y, x] or not white[y, x]: continue
        bg[y, x] = True; q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    return bg


def flat(s, keep, n=28):
    """snap to one flat palette of n colours (median cut over the thing's own pixels)"""
    pts = s[keep].astype('uint8')
    if not len(pts): return s
    pal = Image.fromarray(pts.reshape(1, -1, 3)).quantize(n, method=Image.MEDIANCUT)
    P = np.array(pal.getpalette()[:n * 3]).reshape(-1, 3)
    d = ((s[:, :, None, :] - P[None, None]) ** 2).sum(3); return P[d.argmin(2)]


def cabin(letter):
    a = np.asarray(Image.open(os.path.join(CON, f'cabin-{letter}.png')).convert('RGB'))
    G = 152                                     # back onto his base hut's own grid (the anchor was it at 6x)
    s = shrink(a, G, G); bg = bg_mask(s); s = flat(s, ~bg, 32)
    im = Image.fromarray(np.dstack([s, np.where(bg, 0, 255)]).astype('uint8')); im = im.crop(im.getbbox())
    bw, bh = BASE_BOX[2] - BASE_BOX[0], BASE_BOX[3] - BASE_BOX[1]
    k = min(1.0, 116 / im.width, (BASE_BOX[3] - 1) / im.height)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)
    fr = Image.new('RGBA', (116, 154), (0, 0, 0, 0)); fr.paste(im, (BASE_BOX[0] + (bw - im.width) // 2, BASE_BOX[3] - im.height))
    fr.save(os.path.join(CON, f'cabin-{letter}-game.png')); return fr


def blobs(m, gap=6):
    """the separate views on a sheet: groups of filled cells (cells closer than `gap` join), biggest four, in reading order (top row first)"""
    from PIL import ImageFilter
    big = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(gap * 2 + 1))) > 0
    H, W = big.shape; lab = np.zeros((H, W), int); boxes = []
    for y0 in range(H):
        for x0 in range(W):
            if not big[y0, x0] or lab[y0, x0]: continue
            n = len(boxes) + 1; q = deque([(y0, x0)]); lab[y0, x0] = n; ys, xs = [], []
            while q:
                y, x = q.popleft(); ys.append(y); xs.append(x)
                for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= yy < H and 0 <= xx < W and big[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; q.append((yy, xx))
            boxes.append((len(ys), min(ys), max(ys) + 1, min(xs), max(xs) + 1))
    boxes = sorted(boxes, reverse=True)[:4]
    rowh = max(b[2] - b[1] for b in boxes) * .5
    return sorted(boxes, key=lambda b: (round(b[1] / rowh), b[3]))


PITCH = 2752 / 1920 * 10      # the anchor's art pixel on a 2752-wide answer (14.33 px): read there, a view is at the CAST'S OWN pixel size
SKIN_FIT = {'b': 30}          # B came back far bigger than the cast (a 34 px art pixel): read on a grid that makes its front 30 px wide (the UFO's 20, the car's 37)


def skin(letter):
    """the four views (TOP SIDE FRONT BACK, in the sheet's reading order), each read at the cast's pixel size (or SKIN_FIT) and snapped to a flat palette"""
    a = np.asarray(Image.open(os.path.join(CON, f'skin-{letter}.png')).convert('RGB'))
    k = 4; m = ~bg_mask(a[::k, ::k].astype(int)); out = []; crops = []
    for _, y0, y1, x0, x1 in blobs(m):
        sub = m[y0:y1, x0:x1]; ys, xs = np.nonzero(sub)   # the blob's box was grown: trim it back to real pixels
        crop = a[(y0 + ys.min()) * k:(y0 + ys.max() + 1) * k, (x0 + xs.min()) * k:(x0 + xs.max() + 1) * k]
        crops.append(crop)
    if letter in SKIN_FIT: p = crops[2].shape[1] / SKIN_FIT[letter]   # the FRONT view sets it
    else: p = PITCH * a.shape[1] / 2752
    for crop in crops:
        gw, gh = max(1, round(crop.shape[1] / p)), max(1, round(crop.shape[0] / p))
        s = shrink(crop, gw, gh); bg = bg_mask(s)
        s = flat(s, ~bg, 24)
        im = Image.fromarray(np.dstack([s, np.where(bg, 0, 255)]).astype('uint8'))
        out.append(im.crop(im.getbbox()) if im.getbbox() else im)
    for n, im in zip(('top', 'side', 'front', 'back'), out): im.save(os.path.join(CON, f'skin-{letter}-{n}.png'))
    print('skin', letter, [(im.width, im.height) for im in out])
    return out


def concepts():
    from PIL import ImageDraw
    # cabins at game size beside a real hut, then the same 3x
    huts = [Image.open('assets/town4/cabins/cabin3.png').convert('RGBA')]
    for L in 'ab':
        if os.path.exists(os.path.join(CON, f'cabin-{L}.png')): huts.append(cabin(L))
    sh = Image.new('RGBA', (len(huts) * 126 + 10, 164), (58, 74, 52, 255))
    for i, h in enumerate(huts): sh.alpha_composite(h, (10 + i * 126, 5))
    sh.resize((sh.width * 3, sh.height * 3), Image.NEAREST).save(os.path.join(CON, '_check-cabins.png'))
    # skins: the Warden's three views, then each concept's four
    rows = [[None, Image.open(f'{WARDEN}/left.png').convert('RGBA'), Image.open(f'{WARDEN}/front.png').convert('RGBA'), Image.open(f'{WARDEN}/back.png').convert('RGBA')]]
    for L in 'abc':
        if os.path.exists(os.path.join(CON, f'skin-{L}.png')): rows.append(skin(L))
    cw = max(im.width for r in rows for im in r if im) + 8; ch = max(im.height for r in rows for im in r if im) + 8
    sk = Image.new('RGBA', (cw * 4 + 8, ch * len(rows) + 8), (58, 74, 52, 255))
    for j, r in enumerate(rows):
        for i, im in enumerate(r):
            if im: sk.alpha_composite(im, (8 + i * cw + (cw - 8 - im.width) // 2, 8 + j * ch + (ch - 8 - im.height)))
    sk.resize((sk.width * 4, sk.height * 4), Image.NEAREST).save(os.path.join(CON, '_check-skins.png'))
    print('concept checks written')


# ================= BUILT (2 Dec, his picks: cabin B, skin C) =================
CABIN_PICK = 'b'


def polish_edges(a, keep_lum=120):
    """a picture's outside edge: pale pixels there (the AI's white halo snapped onto the window yellow / light tan) take the colour most of their
    opaque neighbours have; one with fewer than 3 opaque neighbours goes clear. Two passes."""
    a = a.copy()
    for _ in range(2):
        al = a[..., 3] > 0; H, W = al.shape; fix = []
        for y in range(H):
            for x in range(W):
                if not al[y, x]: continue
                nb = [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and 0 <= y + dy < H and 0 <= x + dx < W]
                if all(al[q] for q in nb) and len(nb) == 8: continue
                if a[y, x, :3].mean() <= keep_lum: continue
                op = [tuple(a[q][:3]) for q in nb if al[q] and a[q][:3].mean() <= keep_lum]
                fix.append((y, x, max(set(op), key=op.count) if len(op) >= 3 else None))
        for y, x, c in fix:
            if c is None: a[y, x, 3] = 0
            else: a[y, x, :3] = c
    return a


def cabin_cut(G):
    a = np.asarray(Image.open(os.path.join(CON, f'cabin-{CABIN_PICK}.png')).convert('RGB'))
    s = shrink(a, G, G); bg = bg_mask(s); s = flat(s, ~bg, 32)
    rgba = np.dstack([s, np.where(bg, 0, 255)]).astype(int)
    rgba = polish_edges(rgba)
    im = Image.fromarray(rgba.astype('uint8')); return im.crop(im.getbbox())


def build_cabin():
    """THE CAPTAIN'S CABIN, outside: his base hut's 152 grid, on the base hut's foot in the 116 x 154 hut frame (the Temple's way, tools/make_temple_cabin.py)
       -> assets/cabins/captain.png, captain-x.png (the 126 wide Christmas frame), and assets/loot/captain-i.png (small, for its YOU GOT card)"""
    im = cabin_cut(152)
    bw = BASE_BOX[2] - BASE_BOX[0]
    k = min(1.0, 116 / im.width, (BASE_BOX[3] - 1) / im.height)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)
    fr = Image.new('RGBA', (116, 154), (0, 0, 0, 0)); fr.paste(im, (BASE_BOX[0] + (bw - im.width) // 2, BASE_BOX[3] - im.height))
    os.makedirs('assets/cabins', exist_ok=True); os.makedirs('assets/loot', exist_ok=True)
    fr.save('assets/cabins/captain.png', optimize=True)
    fx = Image.new('RGBA', (126, 154), (0, 0, 0, 0)); fx.paste(fr, (10, 0)); fx.save('assets/cabins/captain-x.png', optimize=True)
    cabin_cut(64).save('assets/loot/captain-i.png', optimize=True)      # 56 tall: the card shows it at 2x
    print('cabin', fr.getbbox())
    return fr


SKIN_SRC = os.path.join(ART, 'build', 'skin-src-b.png')   # his pick C, redrawn at the cast's own pixel size (Nano Banana Pro edit of the Warden at 14x + concept C)
SKIN_CELL = (17.0, 18.7)                                     # the AI's own grid on that answer (x, y): read off where its colours change
NAVY = (1, 3, 46)
GLOW_H, GLOW_M = (255, 178, 255), (206, 96, 255)   # the eyes' glow (only ever on the FRONT of the face)


def skin_views():
    """the four flat pictures of THE BRINEKIN TIDE LORD, on the AI's own grid (one AI pixel = one game pixel), one shared flat palette, the cast's navy
    line, no pale fringe. LEFT is the RIGHT one mirrored (he is the same on both sides). -> assets/final/brinekin/{front,right,back,left}.png"""
    from scipy import ndimage as nd
    a = np.asarray(Image.open(SKIN_SRC).convert('RGB')).astype(int)
    fg = ~((a.min(2) > 215) & (a.max(2) - a.min(2) < 30))
    lab, n = nd.label(nd.binary_closing(fg, iterations=3)); sz = nd.sum(fg, lab, range(1, n + 1))
    big = sorted([int(i) + 1 for i in np.argsort(sz)[::-1][:4]], key=lambda k: np.nonzero(lab == k)[1].min())
    cx, cy = SKIN_CELL; e_x = np.abs(np.diff(a, axis=1)).sum(-1) > 60; e_y = np.abs(np.diff(a, axis=0)).sum(-1) > 60
    def off(e, c): return max((e[np.round(np.arange(o, len(e), c)).astype(int).clip(0, len(e) - 1)].mean(), o) for o in np.arange(0, c, .5))[1] + 1
    views = []
    for k in big:
        ys, xs = np.nonzero(lab == k); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        X0 = x0 + off(e_x[y0:y1, x0:x1].sum(0).astype(float), cx) % cx - cx; Y0 = y0 + off(e_y[y0:y1, x0:x1].sum(1).astype(float), cy) % cy - cy
        W, H = int((x1 - X0) // cx) + 2, int((y1 - Y0) // cy) + 2; out = np.zeros((H, W, 4), int)
        for j in range(H):
            for i in range(W):
                xa, xb = int(round(X0 + i * cx + cx * .25)), int(round(X0 + (i + 1) * cx - cx * .25)); ya, yb = int(round(Y0 + j * cy + cy * .25)), int(round(Y0 + (j + 1) * cy - cy * .25))
                if xa < 0 or ya < 0: continue
                f = fg[ya:yb, xa:xb]
                if f.size and f.mean() > .5: out[j, i, :3] = np.median(a[ya:yb, xa:xb][f], axis=0); out[j, i, 3] = 255
        ys, xs = np.nonzero(out[..., 3]); views.append(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    # one palette for all four: navy fixed, the rest median-cut
    allp = np.concatenate([v[v[..., 3] > 0][:, :3] for v in views]); dark = allp.sum(1) < 120
    pal = Image.fromarray(allp[~dark].reshape(1, -1, 3).astype('uint8')).quantize(22, method=Image.MEDIANCUT)
    P = np.array(pal.getpalette()[:66]).reshape(-1, 3)
    for i, v in enumerate(views):
        rgb = v[..., :3]; d = ((rgb[:, :, None, :] - P[None, None]) ** 2).sum(3); snap = P[d.argmin(2)]
        eye = np.zeros(rgb.shape[:2], bool); eye[10:17] = True                          # THE EYES: they must GLOW (his words), the palette had dulled them
        eye &= (rgb[..., 2] > 185) & (rgb[..., 1] < 135) & (rgb[..., 0] > 125) & (v[..., 3] > 0)
        snap[rgb.sum(2) < 120] = NAVY; snap[eye] = GLOW_M; snap[eye & (rgb[..., 0] > 170)] = GLOW_H; v[..., :3] = snap
        views[i] = polish_edges(v, 200)
    H = max(v.shape[0] for v in views)
    names = ('front', 'right', 'back')
    os.makedirs('assets/final/brinekin', exist_ok=True); out = {}
    for nm, v in zip(names, views[:3]):
        im = Image.new('RGBA', (v.shape[1], H), (0, 0, 0, 0)); im.paste(Image.fromarray(v.astype('uint8')), (0, H - v.shape[0]))   # feet on the bottom row
        out[nm] = im
    out['left'] = out['right'].transpose(Image.FLIP_LEFT_RIGHT)
    for nm, im in out.items(): im.save(f'assets/final/brinekin/{nm}.png', optimize=True)
    print('views', {k: v.size for k, v in out.items()})
    return out


# ---------- THE TIDE LORD IN 3D (the Warden's way, tools/make_warden3d.py: the shape is carved from his flat pictures, every outside pixel coloured from the
# picture that looks at it). His FACE points DOWN (+y) in every slice; x = across (+x = his left hand, the right of the front picture); z = up.
SK_S, SK_N, SK_SQ = 36, 32, 0.55
SK_C = SK_S // 2
CAPE_T = 2                                   # the moss cape is a sheet this thick behind him (every part at least 2 px: nothing blinks as he turns)
YC = 12                                      # the side picture's column of y = 0 (the middle of his head)
BAND = [0]                                   # the first row of the crown's stone band (read off the front picture)
HEADTOP = ((44, 54, 80), (60, 72, 100))


def sk_ctx():
    V = {k: Image.open(f'assets/final/brinekin/{k}.png').convert('RGBA') for k in ('front', 'right', 'back', 'left')}
    A = {k: np.array(v).astype(int) for k, v in V.items()}

    def inner(a):                            # inside the outer navy line
        al = a[..., 3] > 0; H, W = al.shape; out = al.copy()
        for y in range(H):
            for x in range(W):
                if al[y, x] and tuple(a[y, x, :3]) == NAVY and any(not (0 <= y + dy < H and 0 <= x + dx < W) or not al[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    out[y, x] = False
        return out
    I = {k: inner(a) for k, a in A.items()}
    return A, I


def sk_runs(m):
    runs, st = [], None
    for i, v in enumerate(list(m) + [False]):
        if v and st is None: st = i
        if not v and st is not None: runs.append((st, i - 1)); st = None
    return runs


def sk_moss(c):
    return c[1] > c[0] + 12 and c[1] > c[2]


def skin3d(A, I):
    Hh, WF = A['front'].shape[:2]; WR = A['right'].shape[1]; h = WF // 2
    ROW = lambda z: Hh - 2 - z
    band = min(r for r in range(Hh) if sum(1 for c in range(WF) if I['front'][r, c] and A['front'][r, c, 0] > 170 and A['front'][r, c, 1] > 150) >= 6)
    vox = {}
    for z in range(SK_N):
        r = ROW(z)
        if r < 0: continue
        fr = sk_runs(I['front'][r]); sr = sk_runs(I['right'][r])
        body = [c for c in range(WR) if I['right'][r, c] and not sk_moss(A['right'][r, c])]
        yback = (body[0] - YC) if body else 99                     # where his body ends at the back on this row: behind it is the moss cape
        capex = [WF - 1 - c - h for c in range(WF) if I['back'][r, c] and sk_moss(A['back'][r, c])]
        for (a0, a1) in fr:
            for (b0, b1) in sr:
                xa, xb, ya, yb = a0 - h, a1 - h, b0 - YC, b1 - YC
                cx, cy, rx, ry = (xa + xb) / 2, (ya + yb) / 2, (xb - xa + 1) / 2, (yb - ya + 1) / 2
                for x in range(xa, xb + 1):
                    for y in range(ya, yb + 1):
                        if abs((x - cx) / rx) ** 2.4 + abs((y - cy) / ry) ** 2.4 > 1: continue
                        if y < yback:                                # behind his back only the cape: a thin sheet as wide as the back picture's moss
                            if capex and y >= yback - CAPE_T and min(capex) <= x <= max(capex): vox[(x, y, z)] = 'cape'
                            continue
                        vox[(x, y, z)] = 'body'
        if r < band:                                                # THE CROWN: a ring of crystal spikes round the rim, never a forest of them
            for k in [k for k in vox if k[2] == z]: del vox[k]
            fx = [c - h for c in range(WF) if I['front'][r, c]]
            fx = sorted(set(fx) | {x + (1 if x < 0 else -1) for x in fx})   # every spike at least 2 wide (a 1 px tip blinks as he turns)
            sy = [c - YC for c in range(WR) if I['right'][r, c]]
            hx = next(b - h for a, b in sk_runs(I['front'][band]) if a - h <= 0 <= b - h)          # the band's own rim (the run round his middle on the band's row)
            ys = [c - YC for c in range(WR) if I['right'][band, c]]; yf, yb0 = max(ys), min(ys)
            for x in fx:
                if abs(x) <= hx:
                    for y in (yf, yf - 1, yb0, yb0 + 1):           # the front and back of the ring, right on the band's rim
                        vox[(x, y, z)] = 'crown'
            for y in sy:
                if yb0 <= y <= yf:
                    for x in (-hx, -hx + 1, hx - 1, hx):          # its two sides
                        vox[(x, y, z)] = 'crown'
    BAND[0] = band
    return vox, ROW


def skin_paint(vox, A, I, ROW, pose):
    WF = A['front'].shape[1]; WR = A['right'].shape[1]; h = WF // 2
    FX = lambda x: x + h; BX = lambda x: WF - 1 - (x + h); RY = lambda y: y + YC; LY = lambda y: WR - 1 - (y + YC)
    full = lambda x, y, z: (x, y, z) in vox

    def px(view, col, row):
        a = A[view]
        if not (0 <= row < a.shape[0] and 0 <= col < a.shape[1]) or not I[view][row, col]: return None
        return tuple(int(v) for v in a[row, col, :3])

    def near(view, col, row, navy=True):
        for dr in (0, 1, -1, 2, -2):
            for d in range(0, 8):
                for sgn in (1, -1):
                    p = px(view, col + sgn * d, row + dr)
                    if p is not None and (navy or p != NAVY): return p
        return None
    GL = (GLOW_H, GLOW_M)
    col, side = {}, {}
    for (x, y, z), part in vox.items():
        r = ROW(z); top = not full(x, y, z + 1)
        open4 = [d for d in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not full(x + d[0], y + d[1], z)]
        if not open4 and not top: continue
        nx = ny = 0.0
        for a in range(-2, 3):
            for b in range(-2, 3):
                if (a or b) and not full(x + a, y + b, z):
                    w = 1 / (a * a + b * b); nx += a * w; ny += b * w
        if not open4: nx, ny = x / 16, y / 10                     # a top: it faces the way it sits from his middle
        if part == 'cape': face = 'back' if ny <= 0 or abs(ny) >= abs(nx) * .5 else ('left' if nx > 0 else 'right')
        else: face = ('front' if ny > 0 else 'back') if abs(ny) >= .8 * abs(nx) else ('left' if nx > 0 else 'right')
        side[(x, y, z)] = face
        c = {'front': lambda: near('front', FX(x), r), 'back': lambda: near('back', BX(x), r), 'right': lambda: near('right', RY(y), r), 'left': lambda: near('left', LY(y), r)}[face]()
        if c is None: c = near('front', FX(x), r, False) or (90, 60, 140)
        if c in GL and face != 'front': c = (40, 52, 74)            # the eyes glow on the FRONT of the face only
        if part == 'body' and not open4 and r <= BAND[0] + 1: c = HEADTOP[(x + y) % 3 == 0]   # the top of his head inside the crown: dark carapace, never the band's stone
        if pose == 'out' and c in GL: c = NAVY                    # knocked out: the light in his eyes is out
        col[(x, y, z)] = c
    nb = [(a, b, 0) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b] + [(0, 0, 1), (0, 0, -1)]
    for _ in range(2):                                             # no scattered single pixels
        new = {}
        for (x, y, z), c in col.items():
            if c in GL: continue
            around = [col[(x + a, y + b, z + d)] for a, b, d in nb if (x + a, y + b, z + d) in col]
            if len(around) >= 4 and c not in around: new[(x, y, z)] = max(set(around), key=around.count)
        col.update(new)
    deep = {}                                                      # every detail 2 deep
    for (x, y, z), c in col.items():
        d = {'front': (0, -1), 'back': (0, 1), 'left': (-1, 0), 'right': (1, 0)}.get(side.get((x, y, z)))
        if d and full(x + d[0], y + d[1], z) and (x + d[0], y + d[1], z) not in col: deep[(x + d[0], y + d[1], z)] = c
    col.update(deep)
    todo = [k for k in vox if k not in col]
    while todo:                                                    # the inside takes the colour of the nearest outside (it shows from above)
        new = {}
        for (x, y, z) in todo:
            around = [col[(x + a, y + b, z)] for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if (x + a, y + b, z) in col]
            around = [c for c in around if c != NAVY and c not in GL] or around
            if around: new[(x, y, z)] = max(set(around), key=around.count)
        if not new:
            for k in todo: col[k] = (40, 44, 70)
            break
        col.update(new); todo = [k for k in todo if k not in col]
    sl = [Image.new('RGBA', (SK_S, SK_S), (0, 0, 0, 0)) for _ in range(SK_N)]
    for (x, y, z), c in col.items():
        if 0 <= SK_C + x < SK_S and 0 <= SK_C + y < SK_S and 0 <= z < SK_N: sl[z].putpixel((SK_C + x, SK_C + y), tuple(c) + (255,))
    return sl


def skin_pose(vox, step):
    """a walking step: the two legs slide a pixel opposite ways, the claws swing against them"""
    if not step: return vox
    out = {}
    for (x, y, z), p in vox.items():
        dy = 0
        if p == 'body' and z <= 3 and abs(x) <= 7: dy = step if x < 0 else -step
        elif p == 'body' and z <= 9 and abs(x) >= 11: dy = -step if x < 0 else step
        out[(x, y + dy, z)] = p
    return out


def sk_render(slices, turn_deg, squash=SK_SQ):
    """the game's own loop (index.html stackFrame): turn each slice, squash it, lift it one pixel, then one navy line round the lot"""
    hh = round(SK_S * squash); Wd, Ht = SK_S + 4, hh + SK_N + 4
    out = Image.new('RGBA', (Wd, Ht), (0, 0, 0, 0))
    for z, im in enumerate(slices):
        rr = im.rotate(-turn_deg, Image.NEAREST).resize((SK_S, hh), Image.NEAREST); out.alpha_composite(rr, (2, Ht - 2 - hh - z))
    p = out.load(); edge = []
    for y in range(Ht):
        for x in range(Wd):
            if p[x, y][3] < 60 and any(0 <= x + a < Wd and 0 <= y + b < Ht and p[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge: p[x, y] = NAVY + (255,)
    return out


def build_skin():
    """-> assets/brinekin/brinekin.png (rows: 0 stand, 1 stand, 2 knocked out, 3 step A, 4 step B; N slices of S x S) + brinekin.json,
       and the check sheets mafia2-art/loot/_check-skin16.png (16 headings for each row, at game size, his flat pictures on top) and _check-skin16-3x.png"""
    import json
    A, I = sk_ctx()
    vox, ROW = skin3d(A, I)
    rows = [skin_paint(skin_pose(vox, st), A, I, ROW, ps) for st, ps in ((0, 'stand'), (0, 'stand'), (0, 'out'), (1, 'a'), (-1, 'b'))]
    os.makedirs('assets/brinekin', exist_ok=True)
    strip = Image.new('RGBA', (SK_S * SK_N, SK_S * len(rows)), (0, 0, 0, 0))
    for ri, row in enumerate(rows):
        for z, im in enumerate(row): strip.paste(im, (z * SK_S, ri * SK_S))
    strip.save('assets/brinekin/brinekin.png', optimize=True)
    json.dump({'s': SK_S, 'n': SK_N, 'squash': SK_SQ, 'px': 1}, open('assets/brinekin/brinekin.json', 'w'))
    angs = [i * 22.5 for i in range(16)]
    use = [rows[0], rows[3], rows[4], rows[2]]
    fr = [[sk_render(r, a) for a in angs] for r in use]
    wd, ht = fr[0][0].size
    sheet = Image.new('RGBA', (wd * 16, ht * (len(use) + 1)), (96, 124, 96, 255))
    for a, v in ((0, 'front'), (90, 'left'), (180, 'back'), (270, 'right')):
        im = Image.open(f'assets/final/brinekin/{v}.png').convert('RGBA'); sheet.alpha_composite(im, (angs.index(a) * wd + (wd - im.width) // 2, ht - 2 - im.height))
    for ri in range(len(use)):
        for i, f in enumerate(fr[ri]): sheet.alpha_composite(f, (i * wd, (ri + 1) * ht))
    sheet.save(os.path.join(ART, '_check-skin16.png')); sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST).save(os.path.join(ART, '_check-skin16-3x.png'))
    print('brinekin 3d: %d slices of %dx%d, %d voxels' % (SK_N, SK_S, SK_S, len(vox)))


ROOM_PICK = 'a'


def build_room():
    """THE CAPTAIN'S CABIN, inside: the base room restyled (Nano Banana Pro edit of mafia2-art/cabin-interiors/0-original.png), shrunk to the game's room grid
    exactly as the Temple's (tools/make_temple_cabin.py inside) -> assets/rooms/captain.png + captain-t.png (its little picture)"""
    base = np.asarray(Image.open('assets/room-objects/room-empty.png').convert('RGB')).astype(int)
    H, W = base.shape[:2]; void = base[0, 0]; is_void = np.abs(base - void).sum(2) < 30
    a = np.asarray(Image.open(os.path.join(ART, 'build', f'room-{ROOM_PICK}.png')).convert('RGB')).astype(int)
    out = shrink(a, W, H)
    near_v = (np.abs(out - void).sum(2) < 34) & ~is_void
    out[near_v] = np.maximum(out[near_v], [14, 12, 16]); out[is_void] = void
    im = Image.fromarray(out.astype('uint8')); im.save('assets/rooms/captain.png', optimize=True)
    im.crop((60, 52, 136, 128)).save('assets/rooms/captain-t.png', optimize=True)
    t = Image.open('assets/rooms/temple.png').convert('RGB'); c = Image.open('assets/rooms/classic.png').convert('RGB')
    hut = Image.open('assets/cabins/captain.png').convert('RGBA')
    sh = Image.new('RGBA', (126 + W * 3 + 30, H), (44, 70, 60, 255))
    sh.alpha_composite(hut, (5, 44)); sh.paste(c, (131, 0)); sh.paste(t, (131 + W + 10, 0)); sh.paste(im, (131 + 2 * W + 20, 0))
    sh.save(os.path.join(ART, '_check-cabin.png')); sh.resize((sh.width * 3, sh.height * 3), Image.NEAREST).save(os.path.join(ART, '_check-cabin-3x.png'))
    print('room', im.size)


# ================= THE GHOST PIRATE (3 Dec 2026, his ask: "a pirate ghost skin like the dead pirates that help you") =================
# Source: a Nano Banana Pro edit of the Warden's four views at 14x (mafia2-art/loot/ghost/_anchor-skin.png) with Captain Hale (assets/reef/ghosts.png
# capt0, mafia2-art/loot/ghost/_ref-hale.png) as the look -> mafia2-art/loot/ghost/src-a.png (FRONT, RIGHT, BACK, LEFT; came back nano_banana_2).
# Read on the AI's own grid (20.2 px a cell = one game pixel), one flat teal palette + the cast's navy line, carved into a stack like the Tide Lord.
#   python -I tools/make_loot.py gviews   -> assets/final/ghostpirate/{front,right,back,left}.png
#   python -I tools/make_loot.py ghost    -> assets/ghostpirate/ghostpirate.png + .json, mafia2-art/loot/ghost/_check-ghost16.png (+ -3x)
GP_SRC = os.path.join(ART, 'ghost', 'src-a.png')
GP_CELL, GP_OFF = (20.22, 20.18), (1.0, 15.5)          # the AI's grid (x, y) and where its first line falls: read off where its colours change
GP_S, GP_SQ = 30, 0.55
GP_EYE = (232, 255, 250)                                # his eyes glow: near-white mint, front of the face only
GP_HAT = [0, None]


def gp_views():
    from scipy import ndimage as nd
    a = np.asarray(Image.open(GP_SRC).convert('RGB')).astype(int)
    cx, cy = GP_CELL; ox, oy = GP_OFF
    W, H = int((a.shape[1] - ox) // cx), int((a.shape[0] - oy) // cy)
    g = np.zeros((H, W, 3), int); al = np.zeros((H, W), bool)
    for j in range(H):
        for i in range(W):
            xa, xb = int(ox + i * cx + cx * .3), int(ox + (i + 1) * cx - cx * .3); ya, yb = int(oy + j * cy + cy * .3), int(oy + (j + 1) * cy - cy * .3)
            p = a[ya:yb, xa:xb].reshape(-1, 3); m = np.median(p, axis=0); g[j, i] = m
            al[j, i] = not (m.min() > 222 and m.max() - m.min() < 24)
    lab, n = nd.label(nd.binary_dilation(al, iterations=2)); sz = nd.sum(al, lab, range(1, n + 1))
    big = sorted([int(k) + 1 for k in np.argsort(sz)[::-1][:4]], key=lambda k: np.nonzero(lab == k)[1].min())
    views = []
    for k in big:
        m = al & (lab == k); ys, xs = np.nonzero(m)
        v = np.zeros((ys.max() - ys.min() + 1, xs.max() - xs.min() + 1, 4), int)
        sub = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; v[..., :3] = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; v[..., 3] = np.where(sub, 255, 0)
        views.append(v)
    allp = np.concatenate([v[v[..., 3] > 0][:, :3] for v in views]); dark = allp.sum(1) < 170
    pal = Image.fromarray(allp[~dark].reshape(1, -1, 3).astype('uint8')).quantize(9, method=Image.MEDIANCUT)
    P = [tuple(c) for c in np.array(pal.getpalette()[:27]).reshape(-1, 3)]
    keep = []                                              # near-twins (median cut split one teal four ways) become one: fewer, flatter tones
    for c in P:
        if all(sum((c[k] - q[k]) ** 2 for k in range(3)) > 14 ** 2 for q in keep): keep.append(c)
    P = np.array(keep)
    for i, v in enumerate(views):
        rgb = v[..., :3]; d = ((rgb[:, :, None, :] - P[None, None]) ** 2).sum(3); snap = P[d.argmin(2)]
        snap[rgb.sum(2) < 170] = NAVY
        if i == 0:                                       # THE EYES: the two little cyan pupils in the face (the front only) glow
            eye = (rgb[..., 2] > 170) & (rgb[..., 0] < 150) & (rgb[..., 2] - rgb[..., 0] > 60); eye[:10] = False; eye[18:] = False
            snap[eye] = GP_EYE
        v[..., :3] = snap; views[i] = polish_edges(v, 235)
    Hh = max(v.shape[0] for v in views)
    os.makedirs('assets/final/ghostpirate', exist_ok=True); out = {}
    for nm, v in zip(('front', 'right', 'back'), views[:3]):
        im = Image.new('RGBA', (v.shape[1], Hh), (0, 0, 0, 0)); im.paste(Image.fromarray(v.astype('uint8')), (0, Hh - v.shape[0])); out[nm] = im
    out['left'] = out['right'].transpose(Image.FLIP_LEFT_RIGHT)   # the same on both sides (the stack is carved from one side)
    for nm, im in out.items(): im.save(f'assets/final/ghostpirate/{nm}.png', optimize=True)
    print('ghost views', {k: v.size for k, v in out.items()})
    return out


GP_D, GP_M, GP_L, GP_HI = (34, 84, 98), (70, 138, 148), (120, 194, 188), (204, 246, 236)   # (4 Dec, the main helper's note) three teals + a highlight, nothing else
GP_EYEW, GP_EYEC, GP_LINE, GP_BANDC = (255, 255, 255), (120, 255, 240), (18, 44, 60), (24, 58, 72)


def gp_band(c):
    lum = .3 * c[0] + .59 * c[1] + .11 * c[2]
    return GP_D if lum < 100 else GP_M if lum < 150 else GP_L if lum < 205 else GP_HI


def gp_carve():
    """the body: each row of the FRONT picture crossed with the same row of the SIDE picture, rounded (a superellipse), so the coat is round, never a box.
    THE TRICORN is built by hand on top (gp_hat), not carved: from above its brim is a three-cornered shape (a point at the front, two at the back)
    with its rim turned up, the crown in the middle. Loose dither dots under him fall away; the wisp tails stay where both views have them."""
    V = {k: np.array(Image.open(f'assets/final/ghostpirate/{k}.png').convert('RGBA')).astype(int) for k in ('front', 'right', 'back', 'left')}
    for a in V.values():                                   # the outer navy line comes off (the game draws ONE line round the finished stack)
        al = a[..., 3] > 0; H_, W_ = al.shape; off = []
        for y in range(H_):
            for x in range(W_):
                if al[y, x] and tuple(a[y, x, :3]) == NAVY and any(not (0 <= y + dy < H_ and 0 <= x + dx < W_) or not al[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))): off.append((y, x))
        for y, x in off: a[y, x, 3] = 0
    F, R = V['front'], V['right']; Hh, WF = F.shape[:2]; WR = R.shape[1]; h = WF // 2
    er = next(r for r in range(Hh) if (F[r, :, :3] == GP_EYE).all(-1).any())          # the eye row
    run = [c for c in range(WR) if R[er, c, 3] > 0]; yc = (run[0] + run[-1]) // 2   # y = 0: the middle of his head on the side picture
    hat_bot = er - 5
    vox = {}; N = Hh
    for z in range(N):
        r = Hh - 1 - z
        if r <= hat_bot: continue                          # the hat is built by hand (below)
        for a0, a1 in sk_runs(F[r, :, 3] > 0):
            for b0, b1 in sk_runs(R[r, :, 3] > 0):
                xa, xb, ya, yb = a0 - h, a1 - h, b0 - yc, b1 - yc            # the side picture faces RIGHT: its right = his front (+y)
                cxm, cym, rx, ry = (xa + xb) / 2, (ya + yb) / 2, (xb - xa + 1) / 2, (yb - ya + 1) / 2
                for x in range(xa, xb + 1):
                    for y in range(ya, yb + 1):
                        if abs((x - cxm) / rx) ** 2.3 + abs((y - cym) / ry) ** 2.3 <= 1.02: vox[(x, y, z)] = 'body'
    for _ in range(3):                                     # thin bits (a lone dot, a 1 px strand) blink as he turns: they go
        thin = [k for k in vox if sum((k[0] + a, k[1] + b, k[2]) in vox for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) < 2]
        if not thin: break
        for k in thin: del vox[k]
    zb = Hh - 1 - hat_bot                                  # the brim sits right on top of his head
    gp_hat(vox, zb)
    lo = min(z for _, _, z in vox)                         # the loose dither dots under him carve away: the empty bottom slices go
    vox = {(x, y, z - lo): p for (x, y, z), p in vox.items()}; N -= lo
    for k in V: V[k] = V[k][:V[k].shape[0] - lo]
    GP_HAT[:] = [hat_bot, er]
    return V, vox, h, yc, N


def gp_hat(vox, zb):
    """THE TRICORN by hand. r(t) = R0 (1 + A cos 3(t - front)): three corners (front, back-left, back-right), three softer sides. Two slices of brim,
    a 2 px rim turned up round it (lower at the three points, so they stick out), a hat band, a round crown on top."""
    R0, A, front, oy = 10.2, .15, math.pi / 2, -1.5        # (its front point just clears his face: a bigger brim covered it from the game's camera)
    for x in range(-15, 15):
        for y in range(-15, 15):
            d = math.hypot(x, y - oy); t = math.atan2(y - oy, x); k3 = math.cos(3 * (t - front)); rr = R0 * (1 + A * k3)
            if d > rr: continue
            vox[(x, y, zb)] = 'brim'; vox[(x, y, zb + 1)] = 'brim'
            if d > rr - 2.1:                               # the upturned rim
                vox[(x, y, zb + 2)] = 'rim'
                if k3 < .6: vox[(x, y, zb + 3)] = 'rim'
    for ang, ln in ((front, 1.6), (front + 2 * math.pi / 3, 3.2), (front - 2 * math.pi / 3, 3.2)):   # the three POINTS, sharp: a short one over his face, two longer behind
        ux, uy = math.cos(ang), math.sin(ang); r0 = R0 * (1 + A) - 1
        for i in range(0, 9):
            d = r0 + i * .5
            if d > r0 + 1 + ln: break
            w = max(.5, 1.6 * (1 - (d - r0) / (ln + 1)))
            for j in (-1, 0, 1):
                if abs(j) > w: continue
                X, Y = round(ux * d - uy * j), round(uy * d + ux * j + oy)
                if -15 <= X < 15 and -15 <= Y < 15:
                    vox.setdefault((X, Y, zb + 1), 'brim'); vox[(X, Y, zb + 2)] = 'rim'
    for z, (rx, ry) in enumerate([(6.5, 6)] * 4 + [(5.5, 5)]):
        for x in range(-8, 9):
            for y in range(-8, 9):
                if (x / rx) ** 2 + ((y - oy + .5) / ry) ** 2 <= 1: vox[(x, y, zb + 2 + z)] = 'band' if z == 0 else 'crown'


def gp_paint(V, vox, h, yc, N, sway=0, out=False):
    F, R, B, L = V['front'], V['right'], V['back'], V['left']; Hh, WF = F.shape[:2]; WR = R.shape[1]
    hat_bot, er = GP_HAT; face_rows = range(hat_bot + 1, er + 7)

    def px(a, c, r, navy=True):
        for dr in (0, 1, -1):
            for d in range(0, 6):
                for s_ in (1, -1):
                    cc, rr = c + s_ * d, r + dr
                    if 0 <= rr < a.shape[0] and 0 <= cc < a.shape[1] and a[rr, cc, 3] > 0:
                        p = tuple(int(q) for q in a[rr, cc, :3])
                        if navy or p != NAVY: return p
        return None
    eyes = {(r, c) for r in range(Hh) for c in range(WF) if tuple(F[r, c, :3]) == GP_EYE}
    wt0 = gp_wisp_top(V)
    sock = {(r, c + b) for r, c in eyes for b in (-1, 1)}
    full = lambda x, y, z: (x, y, z) in vox
    col, keep = {}, set()
    for (x, y, z), part in vox.items():
        r = Hh - 1 - z; top = not full(x, y, z + 1)
        open4 = [d for d in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not full(x + d[0], y + d[1], z)]
        if not open4 and not top: continue
        if part != 'body':                                 # the hat: flat tones, a light edge on the rim, a dark band
            if part == 'band': c = GP_BANDC
            elif part == 'crown': c = GP_L if top else (GP_D if x - y * .3 > 2 else GP_M)
            elif part == 'rim': c = GP_HI if top else (GP_D if open4 and math.hypot(x, y + 1.5) > 7.5 else GP_M)
            else: c = GP_M if top else GP_D
            col[(x, y, z)] = c; keep.add((x, y, z)); continue
        if r in face_rows and y > 0 and 0 <= x + h < WF and F[r, x + h, 3] > 0 and (open4 or top):   # THE FACE wraps the front half of his head:
            p = tuple(int(q) for q in F[r, x + h, :3])                                            # it reads from any heading within ~60 of the front
            if (r, x + h) in eyes: c = GP_D if out else GP_EYEW
            elif p == NAVY: c = (GP_D if out else GP_EYEC) if (r, x + h) in sock else GP_LINE   # (sock: the dark pixel right beside each eye glows too)
            elif r <= er + 1: c = GP_HI                    # his face: one pale tone, so the glowing eyes and the dark brows read
            else: c = {GP_D: GP_M, GP_M: GP_L, GP_L: GP_L, GP_HI: GP_HI}[gp_band(p)]   # the beard: pale, with darker strands
            col[(x, y, z)] = c; keep.add((x, y, z)); continue
        nx = ny = 0.0
        for a in range(-2, 3):
            for b in range(-2, 3):
                if (a or b) and not full(x + a, y + b, z): w = 1 / (a * a + b * b); nx += a * w; ny += b * w
        if not open4: nx, ny = x / 12, y / 10
        face = ('front' if ny > 0 else 'back') if abs(ny) >= .8 * abs(nx) else ('left' if nx > 0 else 'right')
        c = {'front': lambda: px(F, x + h, r), 'back': lambda: px(B, WF - 1 - (x + h), r), 'right': lambda: px(R, y + yc, r), 'left': lambda: px(L, WR - 1 - (y + yc), r)}[face]()
        if z < wt0:                                        # the tails: the pictures' own pale wisps
            col[(x, y, z)] = gp_band(c) if c and c not in (GP_EYE, NAVY) else GP_L; continue
        # THE COAT: shaded like a solid thing (light from the front-left, above), not the pictures' speckle; only their lines and buttons stay
        nl = math.hypot(nx, ny) or 1; lit = (-.55 * nx + .65 * ny) / nl + (.35 if not open4 else 0)
        t = GP_L if lit > .55 else GP_D if lit < -.7 else GP_M
        if face in ('front', 'back') and c == NAVY: t = GP_D
        elif face == 'front' and c and gp_band(c) == GP_HI: t = GP_L
        col[(x, y, z)] = t
    nb = [(a, b, 0) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b] + [(0, 0, 1), (0, 0, -1)]
    for _ in range(3):                                     # NO SPECKLE: every body voxel takes the commonest tone round it (a mode filter); the face and hat are left alone
        new = {}
        for k, c in col.items():
            if k in keep: continue
            x, y, z = k; around = [col[(x + a, y + b, z + d)] for a, b, d in nb if (x + a, y + b, z + d) in col and (x + a, y + b, z + d) not in keep] + [c]
            if len(around) < 4: continue
            best = max(set(around), key=around.count)
            if best != c and around.count(best) > around.count(c) + 1: new[k] = best
        col.update(new)
    todo = [k for k in vox if k not in col]                # the inside takes the colour of the nearest outside (it shows from above)
    while todo:
        new = {}
        for (x, y, z) in todo:
            around = [col[(x + a, y + b, z)] for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if (x + a, y + b, z) in col]
            if around: new[(x, y, z)] = max(set(around), key=around.count)
        if not new:
            for k in todo: col[k] = GP_M
            break
        col.update(new); todo = [k for k in todo if k not in col]
    C = GP_S // 2; sl = [Image.new('RGBA', (GP_S, GP_S), (0, 0, 0, 0)) for _ in range(N)]
    wt = gp_wisp_top(V)
    for (x, y, z), c in col.items():
        dx = dy = 0
        if sway and z < wt:                                # THE TAIL-WISPS DRIFT: the lower they are, the further they lean (frame B)
            k = (wt - z) / wt; dx = round(sway * k * 1.6); dy = -round(abs(sway) * k * .8)
        X, Y = C + x + dx, C + y + dy
        if 0 <= X < GP_S and 0 <= Y < GP_S: sl[z].putpixel((X, Y), tuple(c) + (255,))
    return sl


def gp_wisp_top(V):
    """the slice where his coat ends and the tails begin (the widest row from the bottom up that is narrower than the coat's hem)"""
    F = V['front']; Hh = F.shape[0]; w = [(F[r, :, 3] > 0).sum() for r in range(Hh)]
    hem = max(range(Hh - 12, Hh), key=lambda r: w[r] if r < Hh - 3 else -1)
    return Hh - 1 - hem


def gp_render(slices, turn_deg, squash=GP_SQ):
    S, N = GP_S, len(slices); hh = round(S * squash); Wd, Ht = S + 4, hh + N + 4
    o = Image.new('RGBA', (Wd, Ht), (0, 0, 0, 0))
    for z, im in enumerate(slices):
        rr = im.rotate(-turn_deg, Image.NEAREST).resize((S, hh), Image.NEAREST); o.alpha_composite(rr, (2, Ht - 2 - hh - z))
    p = o.load(); edge = []
    for y in range(Ht):
        for x in range(Wd):
            if p[x, y][3] < 60 and any(0 <= x + a < Wd and 0 <= y + b < Ht and p[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge: p[x, y] = NAVY + (255,)
    return o


def build_ghost():
    """-> assets/ghostpirate/ghostpirate.png: rows 0 still, 1 tails drifted, 2 knocked out (eyes dark), 3 = 0 and 4 = 1 (the strip shape every 3D outfit has)"""
    import json
    V, vox, h, yc, N = gp_carve()
    r0 = gp_paint(V, vox, h, yc, N); r1 = gp_paint(V, vox, h, yc, N, sway=1); r2 = gp_paint(V, vox, h, yc, N, out=True)
    rows = [r0, r1, r2, r0, r1]
    os.makedirs('assets/ghostpirate', exist_ok=True)
    strip = Image.new('RGBA', (GP_S * N, GP_S * len(rows)), (0, 0, 0, 0))
    for ri, row in enumerate(rows):
        for z, im in enumerate(row): strip.paste(im, (z * GP_S, ri * GP_S))
    strip.save('assets/ghostpirate/ghostpirate.png', optimize=True)
    json.dump({'s': GP_S, 'n': N, 'squash': GP_SQ, 'px': 1}, open('assets/ghostpirate/ghostpirate.json', 'w'))
    angs = [i * 22.5 for i in range(16)]
    fr = [[gp_render(r, a) for a in angs] for r in (r0, r1, r2)]
    wd, ht = fr[0][0].size
    sheet = Image.new('RGBA', (wd * 16, ht * 4), (96, 124, 96, 255))
    for a, v in ((0, 'front'), (90, 'left'), (180, 'back'), (270, 'right')):
        im = Image.open(f'assets/final/ghostpirate/{v}.png').convert('RGBA'); sheet.alpha_composite(im, (angs.index(a) * wd + (wd - im.width) // 2, ht - 2 - im.height))
    for cast in ('mafia', 'stag'):                       # the cast beside him for height (last two cells of the top row)
        im = Image.open(f'assets/final/{cast}/front.png').convert('RGBA'); k = 14 if cast == 'mafia' else 15
        sheet.alpha_composite(im, (k * wd + (wd - im.width) // 2, ht - 2 - im.height))
    for ri in range(3):
        for i, f in enumerate(fr[ri]): sheet.alpha_composite(f, (i * wd, (ri + 1) * ht))
    sheet.save(os.path.join(ART, 'ghost', '_check-ghost16.png')); sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST).save(os.path.join(ART, 'ghost', '_check-ghost16-3x.png'))
    print('ghost pirate 3d: %d slices of %dx%d, %d voxels, tails from slice %d down' % (N, GP_S, GP_S, len(vox), gp_wisp_top(V)))


if __name__ == '__main__':
    {'anchors': anchors, 'concepts': concepts, 'cabin': build_cabin, 'views': skin_views, 'skin': build_skin, 'room': build_room,
     'gviews': gp_views, 'ghost': build_ghost}[sys.argv[1] if len(sys.argv) > 1 else 'concepts']()
