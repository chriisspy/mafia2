"""THE GHOST PIRATE IN 3D, the Warden's way (18 Dec 2026, his words: "looks really low detail. fix it to look like our style of 2d pixel art but in 3d").
The first build (tools/make_loot.py ghost, 3 Dec) carved him from his flat pictures and then RE-SHADED him in three flat teals and smoothed the
speckle away: every line, button, cuff and strand of the 2D art was lost, and he came out a teal lump. (A hand-modelled one, earlier on 18 Dec, was no
better: his word, "really low detail".)

THE 2D ART IS THE SKIN (tools/make_warden3d.py's rule). The shape and the colours come from his flat pictures, assets/final/ghostpirate
(front, right, back: the 2D pixel art, at the cast's own pixel size):
  one slice per picture row, so the front of the stack IS the front picture, row for row, the side the side picture, the back the back picture;
  HEAD, COAT, TAIL: his width at each height is read off the FRONT picture, his depth off the RIGHT picture (rounded: a superellipse, never a box);
  every outside pixel takes the colour of the picture that looks at it, inner lines and all. Tops take the colour of their own row.
  The one navy line round each picture comes off first: the game draws ONE line round the finished stack.
THE HAT is the one part built by hand: front x side of a tricorn is a solid block (a blob from above, and it hung over his eyes). So it is a real
  tricorn: a brim (an oval plate), its edge turned UP all the way round as high as the front picture says in front and the back picture says behind,
  and a crown inside. Its outside still wears the pictures; the rim's top is light, the inside dark (the dark notch the front picture shows).
HIS EYES are the cast's: two solid dark eyes, 2 wide and 3 tall (the picture's were hollow rings: they read as "U U" in the game).

Run from the mafia2 folder:   python -I tools/make_ghost3d.py
Writes  assets/ghostpirate/ghostpirate.png + .json   rows 0 still, 1 tail drifted, 2 knocked out (eyes shut), 3 = 0, 4 = 1 (the strip every 3D outfit has)
        ../mafia2-art/loot/ghost/_check-ghost3d.png (+ -big)   every heading, his flat pictures above them
x = across, y = along (+y = his FRONT, the face points down in a slice), z = up. The game draws it (index.html stackFrame, STACK.ghostpirate).
"""
import json, math, os
from PIL import Image

S, SQ = 30, 0.55
C = S // 2
NAVY = (1, 3, 46)
LIGHT, MID, SHADE, DARK, PALE = (118, 185, 182), (79, 146, 154), (53, 111, 125), (44, 97, 112), (209, 248, 237)   # the pictures' own five teals
TRIM = (164, 222, 212)              # the hat's pale edge (Captain Hale's hat has one)
HAT, HAT_D, HAT_K = (53, 111, 125), (36, 84, 100), (24, 62, 80)   # the hat is the DARK thing on him (Hale's is): dark hat, pale face, mid coat = three clear parts
V = {k: Image.open('assets/final/ghostpirate/%s.png' % k).convert('RGBA') for k in ('front', 'right', 'back')}
HH, WF, WR = V['front'].height, V['front'].width, V['right'].width
XC = WF // 2                        # the front picture's middle column = x 0
HATR = 12                           # the hat is the picture rows up to this one


def despeckle(im):
    """THE CAST'S FLAT COLOUR: a lone pixel one shade off its neighbours is AI speckle and takes their colour. Lines (navy) and bright details
    (a pale button, a glint) stay: only neighbouring teals are merged"""
    ramp = [DARK, SHADE, MID, LIGHT]
    for _ in range(2):
        src = im.copy()
        for y in range(im.height):
            for x in range(im.width):
                p = src.getpixel((x, y))
                if p[3] < 128 or p[:3] not in ramp: continue
                nb = [src.getpixel((x + a, y + b))[:3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + a < im.width and 0 <= y + b < im.height and src.getpixel((x + a, y + b))[3] >= 128]
                if p[:3] in nb: continue
                tl = [q for q in nb if q in ramp]
                if len(tl) >= 2:
                    m = max(set(tl), key=tl.count)
                    if tl.count(m) >= 2 and abs(ramp.index(m) - ramp.index(p[:3])) <= 2: im.putpixel((x, y), m + (255,))
    return im


V = {k: despeckle(im) for k, im in V.items()}


def raw(view, col, row):
    im = V[view]
    if not (0 <= col < im.width and 0 <= row < im.height): return None
    p = im.getpixel((col, row))
    return p[:3] if p[3] >= 128 else None


def px(view, col, row):
    """the colour of a flat picture's pixel; None outside it, on clear, or on its OUTSIDE line (the navy line round the figure)"""
    p = raw(view, col, row)
    if p is None: return None
    if p == NAVY and any(raw(view, col + a, row + b) is None for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): return None
    return p


def near(view, col, row, navy=True):
    """that pixel, or the nearest one along its row (then the rows next to it) that has a colour. navy=False: never a line"""
    for dr in (0, 1, -1, 2, -2):
        for d in range(0, 8):
            for s in (1, -1):
                p = px(view, col + s * d, row + dr)
                if p is not None and (navy or p != NAVY): return p
    return None


def runs(view, row):
    """the stretches of a picture row that are him (inside the outside line)"""
    out, a = [], None
    for c in range(V[view].width + 1):
        on = c < V[view].width and px(view, c, row) is not None
        if on and a is None: a = c
        if not on and a is not None: out.append((a, c - 1)); a = None
    return out


def sockets():
    """his two eye sockets on the front picture: (middle column, the pupil's lower row)"""
    for r in range(8, 22):
        cs = [c for c in range(1, WF - 1) if raw('front', c - 1, r) == NAVY and raw('front', c + 1, r) == NAVY and raw('front', c, r + 1) == NAVY
              and raw('front', c, r) not in (None, NAVY) and raw('front', c, r - 1) not in (None, NAVY)]
        if len(cs) >= 2: return cs, r
    return [9, 15], 15


EYES, ER = sockets()
FRONT0 = V['front'].copy()


def eyes(shut):
    """THE CAST'S EYES on the front picture: each socket's two inner columns solid dark, three rows; its outer column back to his pale skin.
    shut (knocked out): only the socket's bottom line is left, a flat closed eye"""
    im = FRONT0.copy()
    for c in EYES:
        inner = (c, c + 1) if c < XC else (c - 1, c); outer = c - 1 if c < XC else c + 1
        for r in (ER - 1, ER, ER + 1):
            im.putpixel((outer, r), PALE + (255,))
            for k in inner: im.putpixel((k, r), (PALE if shut and r <= ER else NAVY) + (255,))
        if shut: im.putpixel((outer, ER + 1), NAVY + (255,))
    V['front'] = im


_r = [c for c in range(WR) if px('right', c, ER) is not None]
YC = (_r[0] + _r[-1] + 1) // 2      # y 0 = the middle of his head on the side picture
SH = {}                             # per picture row: how far the tail was slid to hang straight under him


def plan(x, y, shrink=0.0):
    """THE TRICORN FROM ABOVE: three corners. A blunt one in front, level with his face (y 7); the other two out to the sides behind (x 12, y -5);
    round at the back. shrink: the same shape, that much smaller all round"""
    if y > 7.5 - shrink or y < -10.5 + shrink: return False
    if y >= -5: w = 6.5 + (7.5 - y) * (12.6 - 6.5) / 12.5 - shrink * 1.1
    else: w = (12.6 - shrink) * max(0.0, 1 - ((-5 - y) / (5.5 - shrink)) ** 2) ** .5
    return abs(x) <= w


def rim_top(x, y):
    """how high the brim is turned up there (a picture row; smaller = higher): LOW at the three corners, HIGH in the middle of each side.
    From the front that is the tricorn's own look: a dip over his forehead, a wing up either side"""
    a = abs(math.degrees(math.atan2(x, y + 1.5)))            # 0 = straight ahead, 180 = straight behind
    if a <= 105.5: return 9 - round(4.4 * math.sin(math.pi * a / 105.5) ** .8)
    return 9 - round(3.0 * math.sin(math.pi / 2 * (a - 105.5) / 74.5))


def carve():
    vox = {}
    # ---- head, coat and tail: front x side ----
    for r in range(HATR + 1, HH):
        z = HH - 1 - r
        sr = runs('right', r)
        if not sr: continue
        mid = (min(b for b, _ in sr) + max(b for _, b in sr)) / 2 - YC
        SH[r] = round((-1 - mid) * min(1, max(0, (r - 27) / 5)))          # in the side picture his tail trails BACK: from the front it then hid behind him
        for a0, a1 in runs('front', r):
            for b0, b1 in sr:
                xa, xb, ya, yb = a0 - XC, a1 - XC, b0 - YC + SH[r], b1 - YC + SH[r]     # the side picture faces RIGHT: its right edge is his front (+y)
                if r <= 18 and b1 == max(b for _, b in sr): yb = 7                      # his FACE is one flat front, level with the hat's (a row set back hides under the row above: his eyes)
                cx, cy, rx, ry = (xa + xb) / 2, (ya + yb) / 2, (xb - xa + 1) / 2, (yb - ya + 1) / 2
                for x in range(xa, xb + 1):
                    for y in range(ya, yb + 1):
                        if abs((x - cx) / rx) ** 2.6 + abs((y - cy) / ry) ** 2.6 <= 1.03: vox[(x, y, z)] = 'body'
    for _ in range(3):                                     # a lone dot or a 1 px strand blinks as he turns: they go (the loose dither dots under him too)
        thin = [k for k in vox if sum((k[0] + a, k[1] + b, k[2]) in vox for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) < 2]
        if not thin: break
        for k in thin: del vox[k]
    # ---- his head carries on up inside the hat (the hat's front corner is narrower than his face) ----
    base = [(x, y) for (x, y, z) in vox if z == HH - 1 - (HATR + 1)]
    for r in range(11, HATR + 1):                          # (no higher than the brim's plate: his scalp showed through the hat as pale dashes)
        for (x, y) in base: vox[(x, y, HH - 1 - r)] = 'body'
    # ---- the tricorn ----
    for r in range(2, HATR + 1):
        z = HH - 1 - r
        for x in range(-13, 14):
            for y in range(-11, 8):
                if not plan(x, y): continue
                if not plan(x, y, 3):                                                                # the turned-up edge, 3 thick
                    if rim_top(x, y) <= r <= (10 if y > 4 else HATR): vox[(x, y, z)] = 'rim'
                elif r >= 11 and y <= 4: vox[(x, y, z)] = 'plate'                                    # the brim's flat inside (never in front of his forehead)
        k = 1.0
        if 7 <= r <= 10:                                                                             # the crown: a dome in the middle
            for x in range(-8, 9):
                for y in range(-9, 6):
                    if (x / (6.2 * k)) ** 2 + ((y + 2) / (4.6 * k)) ** 2 <= 1 and vox.get((x, y, z)) != 'rim': vox[(x, y, z)] = 'crown'
    lo = min(z for _, _, z in vox)
    return {(x, y, z - lo): p for (x, y, z), p in vox.items()}, lo


def paint(vox, lo, out=False):
    eyes(out)
    full = lambda x, y, z: (x, y, z) in vox
    N = max(z for _, _, z in vox) + 1
    col = {}
    for (x, y, z), part in vox.items():
        r = HH - 1 - (z + lo); top = not full(x, y, z + 1)
        open4 = [d for d in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not full(x + d[0], y + d[1], z)]
        if not open4 and not top: continue
        nx = ny = 0.0
        for a in range(-2, 3):
            for b in range(-2, 3):
                if (a or b) and not full(x + a, y + b, z): w = 1 / (a * a + b * b); nx += a * w; ny += b * w
        fx, bx = x + XC, WF - 1 - (x + XC)
        if part == 'crown': c = (HAT if top else HAT_D) if (top or open4) else None   # the crown: a plain flat cap, one shade down its side
        elif part == 'plate': c = HAT_D if top else None
        elif part == 'rim':
            if not (top or open4): c = None
            elif top and not plan(x, y, 1): c = TRIM                                      # its top edge: the pale trim, ONE pixel, all the way round
            elif top and not open4: c = HAT                                               # (the rest of its top)
            elif nx * x + ny * (y + 1.5) < 0: c = HAT_D                                   # its inside face
            elif r == 10 and y > 4 and abs(x) <= 5: c = NAVY                              # the line where it sits on his forehead (the front picture's)
            elif not full(x, y, z - 1) and not full(x, y + 1, z - 1): c = HAT_K           # its under edge
            else: c = HAT
        elif not open4:                                    # a TOP (seen from above only): the colour of its own row of the front picture, never a line
            c = near('front', fx, r, navy=False) or near('back', bx, r, navy=False)
        elif ny > 0 and ny >= .45 * abs(nx):               # looks FRONT: the front picture
            c = px('front', fx, r) or near('front', fx, r)
        elif ny < 0 and -ny >= .45 * abs(nx):              # looks BACK: the back picture (mirrored)
            c = px('back', bx, r) or near('back', bx, r)
        elif r > 20:                                       # the SIDES of his coat and tail: the front picture's edge carries on round to the middle, the back picture's
            c = near('front', fx, r, navy=False) if y >= -1 else near('back', bx, r, navy=False)   # from there, never a line (a line's end is a stray dash on a side) (the side picture is all loose hair strands down there: noise when it turns)
        else:                                              # the SIDES of his head: the side picture (the same on both sides): his eye, his beard, his hair
            c = px('right', y - SH.get(r, 0) + YC, r) or near('right', y - SH.get(r, 0) + YC, r)
        if c is not None: col[(x, y, z)] = c
    todo = [k for k in vox if k not in col]                # the inside takes the colour of the nearest outside (a painted detail is then 2 deep: it never blinks)
    while todo:
        new = {}
        for (x, y, z) in todo:
            around = [col[(x + a, y + b, z)] for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if (x + a, y + b, z) in col]
            if around: new[(x, y, z)] = max(set(around), key=around.count)
        if not new:
            for k in todo: col[k] = MID
            break
        col.update(new); todo = [k for k in todo if k not in col]
    return col, N


def slices(col, N, sway=0, wt=9):
    sl = [Image.new('RGBA', (S, S), (0, 0, 0, 0)) for _ in range(N)]
    for (x, y, z), c in col.items():
        dx = dy = 0
        if sway and z < wt:                                # THE TAIL DRIFTS: the lower it is, the further it leans
            k = (wt - z) / wt; dx = round(sway * k * 1.6); dy = -round(abs(sway) * k * .8)
        X, Y = C + x + dx, C + y + dy
        if 0 <= X < S and 0 <= Y < S: sl[z].putpixel((X, Y), tuple(c) + (255,))
    return sl


def render(sl, turn_deg):
    """the game's own loop (index.html stackFrame): turn, squash, lift one pixel a slice; then ONE navy line round it"""
    N = len(sl); hh = round(S * SQ); Wd, Ht = S + 4, hh + N + 4
    o = Image.new('RGBA', (Wd, Ht), (0, 0, 0, 0))
    for z, im in enumerate(sl):
        rr = im.rotate(-turn_deg, Image.NEAREST).resize((S, hh), Image.NEAREST); o.alpha_composite(rr, (2, Ht - 2 - hh - z))
    p = o.load(); edge = []
    for y in range(Ht):
        for x in range(Wd):
            if p[x, y][3] < 60 and any(0 <= x + a < Wd and 0 <= y + b < Ht and p[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge: p[x, y] = NAVY + (255,)
    return o


def main():
    vox, lo = carve()
    col, N = paint(vox, lo); colo, _ = paint(vox, lo, out=True)
    r0 = slices(col, N); r1 = slices(col, N, sway=1); r2 = slices(colo, N)
    rows = [r0, r1, r2, r0, r1]
    os.makedirs('assets/ghostpirate', exist_ok=True)
    strip = Image.new('RGBA', (S * N, S * len(rows)), (0, 0, 0, 0))
    for ri, row in enumerate(rows):
        for z, im in enumerate(row): strip.paste(im, (z * S, ri * S))
    strip.save('assets/ghostpirate/ghostpirate.png', optimize=True)
    json.dump({'s': S, 'n': N, 'squash': SQ, 'px': 1}, open('assets/ghostpirate/ghostpirate.json', 'w'))
    art = os.path.join('..', 'mafia2-art', 'loot', 'ghost')
    if os.path.isdir(art):
        angs = [i * 22.5 for i in range(16)]; fr = [[render(r, a) for a in angs] for r in (r0, r1, r2)]
        wd, ht = fr[0][0].size
        sheet = Image.new('RGBA', (wd * 16, ht * 3), (90, 168, 78, 255))
        for ri in range(3):
            for i, f in enumerate(fr[ri]): sheet.alpha_composite(f, (i * wd, ri * ht))
        sheet.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(os.path.join(art, '_check-ghost3d.png'))
        big = Image.new('RGBA', (wd * 8, ht * 2), (90, 168, 78, 255))
        for i, a in enumerate((0, 45, 90, 135, 180, 225, 270, 315)): big.alpha_composite(render(r0, a), (i * wd, ht))
        for a, k in ((0, 'front'), (2, 'right'), (4, 'back')):     # his flat pictures above the headings they should match
            im = FRONT0 if k == 'front' else V[k]; big.alpha_composite(im, (a * wd + (wd - im.width) // 2, ht - 2 - im.height))
        for i, nm in ((6, 'assets/final/mafia/front.png'), (7, 'assets/final/beanie/front.png')):
            im = Image.open(nm).convert('RGBA'); big.alpha_composite(im, (i * wd + (wd - im.width) // 2, ht - 2 - im.height))
        big.resize((big.width * 5, big.height * 5), Image.NEAREST).save(os.path.join(art, '_check-ghost3d-big.png'))
    print('ghost pirate 3d: %d slices of %dx%d, %d voxels, eyes %s row %d, yc %d' % (N, S, S, len(vox), EYES, ER, YC))


if __name__ == '__main__':
    main()
