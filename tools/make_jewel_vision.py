# THE RING OF VISIONS (4 Dec 2026, his note: "the icons for the selections need to be cleaner and better", "make these parts MUCH better")
#   python -I tools/make_jewel_vision.py         -> assets/pirate/vision.png + vision.json, check sheets in mafia2-art/jewel/
# The four pictures (the Big Ship, Dead Calm Cove by moonlight, the Crab King, Captain Blight) were drawn by Nano Banana Pro as an EDIT of an anchor
# holding the game's own art (mafia2-art/jewel/src/anchor-icons.png: the old icons, the Crab King's own sprite, Blight's own front sprite) and came back
# as mafia2-art/jewel/src/icons-a.png. Here each is read back on a 28-px grid inside its round window, snapped to a flat palette with the cast's navy line,
# and laid on its own night backdrop (Bayer-dithered bands: no gradients). The MEDALLION FRAME round each one is drawn here in code, pixel by pixel:
# a ring of amethyst stone (his Brinekin purple), light from the top-left, engraved ticks, a crystal crest on top and three small studs; a LIT copy
# (hover / picked) has a paler ring and a white rim. Nothing is cut out on a key colour.
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'jewel') + os.sep
SRC = ART + 'src' + os.sep + 'icons-a.png'     # the ship and Blight (sheet 1)
SRC2 = ART + 'src' + os.sep + 'icons-b.png'    # the crab and the cove, redrawn bolder (sheet 2)
NAVY = (26, 20, 48)
W = 29                     # the window: 29 px across (a disc of radius 14 round its middle pixel)
R = 14.0
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])


def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def disc(n, r, c=None):
    c = (n - 1) / 2 if c is None else c
    y, x = np.mgrid[0:n, 0:n]; return np.hypot(x - c, y - c)


def read_icon(q, pad=14):
    """one part of an AI sheet: its round window found from the navy ring, then read on a W-px grid (median of each cell's middle).
    pad < 0: no ring (a figure on white): the window is fitted round the figure itself so all of it is inside (-pad = how many cells to spare)"""
    dark = q.sum(2) < 200
    ys, xs = np.nonzero(dark); cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2; rad = (xs.max() - xs.min()) / 2
    if pad < 0:
        fy, fx = np.nonzero(~((q.min(2) > 215) & (q.max(2) - q.min(2) < 30))); cy += 0
        inner = np.hypot(fx - cx, fy - cy).max() * (W / 2) / (W / 2 + pad)
    else: inner = rad - pad                                   # inside the AI's own ring line
    p = 2 * inner / W
    out = np.zeros((W, W, 4), int)
    for j in range(W):
        for i in range(W):
            x0, x1 = cx - inner + (i + .25) * p, cx - inner + (i + .75) * p; y0, y1 = cy - inner + (j + .25) * p, cy - inner + (j + .75) * p
            cell = q[max(0, int(round(y0))):max(0, int(round(y1)) + 1), max(0, int(round(x0))):max(0, int(round(x1)) + 1)].reshape(-1, 3)
            if not len(cell): out[j, i, :3] = 255; out[j, i, 3] = 255; continue
            out[j, i, :3] = np.median(cell, axis=0); out[j, i, 3] = 255
    return out


def flat(rgb, keep, n):
    pts = rgb[keep]
    if not len(pts): return rgb
    pal = Image.fromarray(pts.reshape(1, -1, 3).astype('uint8')).quantize(n, method=Image.MEDIANCUT)
    P = np.array(pal.getpalette()[:n * 3]).reshape(-1, 3)
    d = ((rgb[:, :, None, :] - P[None, None]) ** 2).sum(3); return P[d.argmin(2)]


def white_bg(rgb, inside):
    """white that reaches the window's edge is background (flood fill from the rim); white inside the picture stays"""
    wh = (rgb.min(2) > 215) & (rgb.max(2) - rgb.min(2) < 30)
    bg = np.zeros(wh.shape, bool); st = [(y, x) for y in range(W) for x in range(W) if wh[y, x] and not inside[y, x]]
    rim = disc(W, R) > R - 1.6
    st += [(y, x) for y in range(W) for x in range(W) if wh[y, x] and rim[y, x]]
    while st:
        y, x = st.pop()
        if not (0 <= y < W and 0 <= x < W) or bg[y, x] or not wh[y, x]: continue
        bg[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    return bg


def backdrop(kind):
    """the night behind a picture: bands stepped in an ordered dither (solid pixels only)"""
    y, x = np.mgrid[0:W, 0:W]; d = disc(W, R) / R; out = np.zeros((W, W, 3), int)
    if kind == 'ship':      # a dusk sky over the sea: violet at the top to a pale lilac horizon
        cols = [hx('#24164a'), hx('#352266'), hx('#4c3384'), hx('#6b4e9e')]; v = y / (W - 1) * 3.2
    elif kind == 'crab':    # the deep water of his pit, a little light behind him (cool, so his purple claws stand out)
        cols = [hx('#24405e'), hx('#1b3150'), hx('#14243e'), hx('#0d182c')]; v = d * 3.2
    else:                   # Blight: a cold dark with a sick purple bloom behind his head
        cols = [hx('#2c1a40'), hx('#201330'), hx('#170d24'), hx('#0f0a1a')]; v = np.hypot(x - (W - 1) / 2, y - 9) / R * 3.0
    lo = np.clip(np.floor(v), 0, len(cols) - 1).astype(int); fr = v - np.floor(v); hi = np.clip(lo + 1, 0, len(cols) - 1)
    pick = np.where(fr * 16 > B4[y & 3, x & 3], hi, lo)
    for k, c in enumerate(cols): out[pick == k] = c
    return out


def outline_fix(rgba, bgmask, dk):
    """the cast's navy line: every picture pixel that touches the backdrop and is dark already becomes pure navy; a light one gets a navy pixel outside it"""
    a = rgba.copy(); fg = ~bgmask
    for y in range(W):
        for x in range(W):
            if not fg[y, x]: continue
            if a[y, x, :3].sum() < dk: a[y, x, :3] = NAVY
    add = np.zeros(fg.shape, bool)
    for y in range(W):
        for x in range(W):
            if fg[y, x]: continue
            nb = [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
            if any(0 <= v < W and 0 <= u < W and fg[v, u] and a[v, u, :3].sum() >= dk for v, u in nb): add[y, x] = True
    return a, add


PAD = {'ship': 4, 'cove': 14, 'crab': -.4, 'blight': 12}       # how much of the AI's window each is read from (more = the picture smaller in ours)
DARK = {'ship': 170, 'cove': 80, 'crab': 95, 'blight': 140}   # how dark a pixel must be to become the navy line


def icon(k, q):
    o = read_icon(q, PAD[k]); rgb = o[..., :3].copy(); dd = disc(W, R); win = dd <= R - .5
    if k == 'cove':     # its own scene fills the window: no backdrop, just snapped
        snap = flat(rgb, win, 18); snap[rgb.sum(2) < DARK[k]] = NAVY; o[..., :3] = snap
    else:
        bg = white_bg(rgb, win) | ~win
        snap = flat(rgb, ~bg, 18); o[..., :3] = snap; o, add = outline_fix(o, bg, DARK[k])
        bd = backdrop(k); o[bg, :3] = bd[bg]; o[add & win, :3] = NAVY
    o[~win, 3] = 0
    return o


# ------------------------------------------------------------------ THE MEDALLION FRAME (D x D + the crest above it)
D = 39; C = (D - 1) / 2; TOP = 4                      # crest rows above the ring
STONE = {'hi': hx('#f0d6ff'), 'l': hx('#c48cff'), 'm': hx('#9a58e8'), 'd': hx('#6a2fc0'), 'dd': hx('#45208a'), 'tick': hx('#2e1560')}
LIT = {'hi': hx('#ffffff'), 'l': hx('#e6c4ff'), 'm': hx('#bb80ff'), 'd': hx('#8a48e0'), 'dd': hx('#6230b0'), 'tick': hx('#3e1f80')}


def gem(o, cx, cy, big, P):
    """a little cut crystal: navy line, a white facet top-left, light, mid, dark"""
    rows = (['..K..', '.KWK.', 'KWlmK', 'KlmdK', 'KmmdK', '.KdK.', '..K..'] if big else ['.K.', 'KWK', 'KmK', '.K.'])
    col = {'K': NAVY, 'W': P['hi'], 'l': P['l'], 'm': P['m'], 'd': P['d']}
    h, w = len(rows), len(rows[0])
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '.': continue
            y, x = cy - h // 2 + j, cx - w // 2 + i
            if 0 <= y < o.shape[0] and 0 <= x < o.shape[1]: o[y, x] = col[ch] + (255,)


def frame(P):
    """the ring: a navy line round the picture, 3 px of cut amethyst, a navy line outside; lit from the top-left in four flat tones"""
    H = D + TOP; o = np.zeros((H, D, 4), int)
    for y in range(D):
        for x in range(D):
            dx, dy = x - C, y - C; r = np.hypot(dx, dy)
            if r <= R - .5: continue                                # the window (the picture goes there)
            if r <= R + .5: o[y + TOP, x] = NAVY + (255,); continue  # the line round the picture
            if r <= R + 3.5:                                         # the stone
                a = np.arctan2(dy, dx); lit = -np.cos(a + np.pi * .75)   # 1 at the top-left, -1 at the bottom-right
                band = r - R - .5                                    # 0..3 across the ring
                if lit > .55: c = P['hi'] if band < 1.1 else P['l']
                elif lit > -.1: c = P['l'] if band < 1.1 else P['m']
                elif lit > -.7: c = P['m'] if band < 2.1 else P['d']
                else: c = P['d'] if band < 1.1 else P['dd']
                o[y + TOP, x] = c + (255,); continue
            if r <= R + 4.5: o[y + TOP, x] = NAVY + (255,)
    cx = int(C)
    # the crest: a tall cut crystal on top, a small one leaning out each side; three small studs at 3, 6 and 9 o'clock
    for side in (-1, 1):
        g = ['.K.', 'KWK', 'KlK', 'KmK', 'KdK'] if side < 0 else ['.K.', 'KlK', 'KmK', 'KdK', 'KdK']
        put(o, g, cx + side * 4 - 1, TOP - 2, P)
    put(o, ['..K..', '.KWK.', 'KWlmK', 'KlmdK', 'KmmdK', 'KmddK', '.KdK.', '..K..'], cx - 2, 0, P)
    for gx, gy in ((0, int(C)), (D - 3, int(C)), (cx - 1, D - 3)):
        put(o, ['.K.', 'KWK', 'KmK', '.K.'] if gy < D - 3 else ['.K.', 'KlK', 'KdK', '.K.'], gx, gy + TOP - 1, P)
    return o


def put(o, rows, x0, y0, P):
    col = {'K': NAVY, 'W': P['hi'], 'l': P['l'], 'm': P['m'], 'd': P['d']}
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '.': continue
            y, x = y0 + j, x0 + i
            if 0 <= y < o.shape[0] and 0 <= x < o.shape[1]: o[y, x] = col[ch] + (255,)


def main():
    a = np.asarray(Image.open(SRC).convert('RGB')).astype(int)
    keys = ['ship', 'cove', 'crab', 'blight']; quads = [(0, 0), (512, 0), (0, 512), (512, 512)]
    b = np.asarray(Image.open(SRC2).convert('RGB')).astype(int); hw = b.shape[1] // 2
    part = {'ship': a[0:512, 0:512], 'blight': a[512:1024, 512:1024], 'crab': b[:, :hw], 'cove': b[:, hw:]}
    icons = [icon(k, part[k]) for k in keys]
    fr, lit = frame(STONE), frame(LIT)
    # the sheet: frame, lit frame, then the four pictures
    Hh = D + TOP; sheet = np.zeros((Hh, D * 2 + 2 + (W + 2) * 4, 4), int); rects = {}
    sheet[:, :D] = fr; rects['frame'] = [0, 0, D, Hh]
    sheet[:, D + 1:2 * D + 1] = lit; rects['lit'] = [D + 1, 0, D, Hh]
    x = 2 * D + 2
    for k, ic in zip(keys, icons): sheet[0:W, x:x + W] = ic; rects[k] = [x, 0, W, W]; x += W + 2
    Image.fromarray(sheet.astype('uint8'), 'RGBA').save('assets/pirate/vision.png', optimize=True)
    json.dump({'rects': rects, 'win': [int(C - (W - 1) / 2), int(C - (W - 1) / 2) + TOP], 'd': D, 'top': TOP}, open('assets/pirate/vision.json', 'w'))
    # CHECK: each medallion at game size on the island's dark, and at 4x
    bgc = (24, 34, 30, 255); one = []
    for ic in icons:
        m = Image.new('RGBA', (D + 4, Hh + 4), bgc); m.alpha_composite(Image.fromarray(fr.astype('uint8'), 'RGBA'), (2, 2))
        wo = int(C - (W - 1) / 2); m.alpha_composite(Image.fromarray(ic.astype('uint8'), 'RGBA'), (2 + wo, 2 + TOP + wo)); one.append(m)
    row = Image.new('RGBA', (len(one) * (D + 6), Hh + 6), bgc)
    for i, m in enumerate(one): row.alpha_composite(m, (i * (D + 6) + 1, 1))
    row.save(ART + '_check-medallions-1x.png'); row.resize((row.width * 4, row.height * 4), Image.NEAREST).save(ART + '_check-medallions-4x.png')
    print('vision.png', sheet.shape, rects)


if __name__ == '__main__' and 'bottles' not in __import__('sys').argv[1:]:
    main()


# ------------------------------------------------------------------ THE BOTTLE HEAPS ON ROT ISLAND (python -I tools/make_jewel_vision.py bottles)
# His bottles in the new look (pirate.js PQ_BOTTLE / PQ_BOT_S / PQ_BOT_L, the same rows and colours): the 'bottles' prop's own 31 x 22 box in
# assets/rot/props.png is repainted (its feet stay where they were), and the workshop's rack and crate too. tools/make_rot.py build calls this itself.
BOTC = {'K': '#1a1430', 'G': '#4fae9c', 'g': '#2a6f6c', 'L': '#94e3cf', 'W': '#f2fffa', 'P': '#f4e3b0', 'p': '#c9a35a', 'R': '#e43b44', 'r': '#9e2835', 'h': '#ff9a9a', 'C': '#c48b4f', 'c': '#7a5226'}
BOT_S = ['..KK..', '.KhRK.', '.KRrK.', '.KLgK.', 'KLWGgK', 'KWPPgK', 'KLRPgK', 'KLPpgK', 'KGGggK', '.KKKK.']
BOT_L = ['.KKKKK......', 'KLWWLLKKKKK.', 'KWPRPPGLLcRK', 'KGPpRpgggcrK', 'KGggggKKKKK.', '.KKKKK......']


def rows_img(rows, flip=False):
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in BOTC: im.putpixel((x, y), hx(BOTC[ch]) + (255,))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


BOT_E = ['..KK..', '.KCcK.', '.KLgK.', '.KLgK.', 'KLWGgK', 'KWLGgK', 'KLWGgK', 'KLGGgK', 'KGGggK', '.KKKK.']   # (an empty one, only corked)


def hall_bottles(P, R):
    """the workshop's RACK (three shelves) and the CRATE of bottles: the old green ones cleared off, rows of his in their place (same boxes)"""
    S, E = rows_img(BOT_S), rows_img(BOT_E)
    x0, y0, w, h = R['rack']; rack = P.crop((x0, y0, x0 + w, y0 + h)); a = np.array(rack)
    back = tuple(int(v) for v in a[33, 4]); empty = (0, 0, 0, 0)
    for top, base, fill in ((0, 19, empty), (24, 36, back), (41, 53, back)):   # each shelf: the space over its board, down to where the bottles stand
        a[top:base + 1, 4:48] = fill   # (the top shelf has no back: open air above it)
    rack = Image.fromarray(a)
    L = rows_img(BOT_L)
    for k, base in enumerate((19, 36, 53)):   # each shelf a little different: one lying down, an empty one or two, not all at one height
        lie = (2, 5, 0)[k]
        for i in range(8):
            if i in (lie, lie + 1): continue
            im = E if (i * 3 + k * 2) % 7 == 1 else S
            rack.alpha_composite(im, (5 + i * 5, base - 9 + (1 if (i + k) % 3 == 0 else 0)))
        rack.alpha_composite(L, (5 + lie * 5 - 1, base - 5))
    P.paste(rack, (x0, y0))
    x0, y0, w, h = R['bcrate']; cr = P.crop((x0, y0, x0 + w, y0 + h)); a = np.array(cr); dark = tuple(int(v) for v in a[10, 8])   # (the crate's dark inside)
    for y in range(15, 30):
        for x in range(4, 36): a[y, x] = dark
    cr = Image.fromarray(a); lay = Image.new('RGBA', cr.size, (0, 0, 0, 0))
    for i in range(5): lay.alpha_composite(S, (5 + i * 6, 17))           # the back row (necks up)
    for i in range(5): lay.alpha_composite(S if i % 2 else E, (8 + i * 6, 21))   # the front row, a little lower
    lay = lay.crop((0, 0, w, 30)); cr.alpha_composite(lay, (0, 0)); P.paste(cr, (x0, y0))


def rot_bottles():
    J = json.load(open('assets/rot/rot.json')); r = J['props']['bottles']; P = Image.open('assets/rot/props.png').convert('RGBA')
    heap = Image.new('RGBA', (r[2], r[3]), (0, 0, 0, 0))
    for im, x, y in ((rows_img(BOT_S), 13, 5), (rows_img(BOT_S), 7, 8), (rows_img(BOT_S), 19, 8), (rows_img(BOT_L), 9, 12), (rows_img(BOT_L), 2, 16), (rows_img(BOT_L, True), 17, 16)):   # (back to front: a real pile)
        heap.alpha_composite(im, (x, y))
    P.paste(heap, (r[0], r[1])); hall_bottles(P, J['props']); P.save('assets/rot/props.png', optimize=True)
    big = Image.new('RGBA', (r[2] + 4, r[3] + 4), (40, 36, 60, 255)); big.alpha_composite(heap, (2, 2)); big.resize((big.width * 6, big.height * 6), Image.NEAREST).save(ART + '_check-rot-heap-6x.png')
    print('rot bottles heap repainted', r)


if __name__ == '__main__' and 'bottles' in __import__('sys').argv[1:]:
    rot_bottles()
