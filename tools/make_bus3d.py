"""The midnight bus in 3D (9 Dec 2026, his ask: "make the bus 3d and make it the same amount of detail as right now").

A SPRITE STACK like the Getaway Car (tools/make_car.py), but carved from pictures instead of drawn in code:
  SIDE  = the flat bus already in the game (assets/next/bus.png), pixel for pixel, so the side you see keeps every detail
  TOP, FRONT, BACK = mafia2-art/next/views-a.png (Nano Banana 3, the flat bus as the reference), cut down to the same grid
A block of the bus is kept only where all three outlines cover it. Each kept block takes its colour from the face it is nearest.

Run from the mafia2 folder:  python -I tools/make_bus3d.py
Writes assets/next/bus3d.png (N slices of S x S in one row, ground slice on the left, NOSE DOWN) and assets/next/bus3d.json {s, n, squash}.
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ART = '../mafia2-art/next/'
WID = 40            # how wide the bus is, in game pixels (its face is a little narrower than it is tall)
SQUASH = 0.55       # the game's camera (STACK)
INK = (26, 20, 48)


def cut(im):
    """the three views on white -> [top, front, back] as RGBA, mirrors trimmed off"""
    a = np.asarray(im.convert('RGB')).astype(int)
    white = (a.min(-1) > 236)
    lab, n = nd.label(white); bg = np.zeros(n + 1, bool)
    for l in set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]): bg[l] = True
    solid = ~(bg[lab] & white)
    solid = nd.binary_opening(solid, structure=np.ones((3, 3)))
    cols = solid.sum(0) > 0; runs = []; x = 0
    while x < len(cols):
        if cols[x]:
            x0 = x
            while x < len(cols) and cols[x]: x += 1
            if x - x0 > 60: runs.append((x0, x))
        else: x += 1
    assert len(runs) == 3, runs
    out = []
    for i, (x0, x1) in enumerate(runs):
        m = solid[:, x0:x1]; ys = np.nonzero(m.sum(1))[0]; m = m[ys[0]:ys[-1] + 1]; px = a[ys[0]:ys[-1] + 1, x0:x1]
        cc = m.sum(0); keepc = np.nonzero(cc > cc.max() * .45)[0]       # mirrors and bumper prongs are thin: off
        rr = m[:, keepc[0]:keepc[-1] + 1].sum(1); keepr = np.nonzero(rr > rr.max() * (.45 if i == 0 else .12))[0]
        m = m[keepr[0]:keepr[-1] + 1, keepc[0]:keepc[-1] + 1]; px = px[keepr[0]:keepr[-1] + 1, keepc[0]:keepc[-1] + 1]
        out.append(Image.fromarray(np.dstack([px, m * 255]).astype(np.uint8), 'RGBA'))
    return out


def main():
    side = np.asarray(Image.open('assets/next/bus.png').convert('RGBA')).copy()
    ink = (side[..., :3] == INK).all(-1) & (side[..., 3] > 0)
    inside = nd.binary_erosion(side[..., 3] > 0, structure=np.ones((3, 3)), border_value=0)
    side[ink & ~inside] = 0                                                # its navy line comes off: the game draws one round the finished stack
    ys, xs = np.nonzero(side[..., 3]); side = side[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    H, L = side.shape[:2]
    top, front, back = cut(Image.open(ART + 'views-a.png'))
    front = np.asarray(front.resize((WID, H), Image.NEAREST)); back = np.asarray(back.resize((WID, H), Image.NEAREST))
    top = np.asarray(top.resize((L, WID), Image.NEAREST).rotate(-90, expand=True))   # its front was on the right: now it points down
    assert top.shape[:2] == (L, WID)
    Sm, Fm, Tm = side[..., 3] > 128, (front[..., 3] > 128) | (back[..., 3] > 128), top[..., 3] > 128
    # the top view's rounded corners only shape the roof and body; the wheels and bumpers below keep the side view's full length
    vox = np.zeros((H, L, WID), bool)                                       # z (0 = roof row of the pictures), y along, x across
    for z in range(H):
        vox[z] = Sm[z][:, None] & Fm[z][None, :] & Tm
    S = L + 2 + (L & 1); C = S // 2
    strip = np.zeros((S, S * H, 4), np.uint8)
    for zi in range(H):                                                     # slice 0 = the ground
        z = H - 1 - zi; m = vox[z]
        if not m.any(): continue
        above = vox[z - 1] if z > 0 else np.zeros_like(m)
        # how far each block is from open air, across and along
        def run(mm, axis):
            d = np.zeros(mm.shape, int); n = mm.shape[axis]
            a = np.moveaxis(mm, axis, 0); o = np.moveaxis(d, axis, 0)
            cnt = np.zeros(a.shape[1], int)
            for i in range(n): cnt = np.where(a[i], cnt + 1, 0); o[i] = cnt
            cnt = np.zeros(a.shape[1], int)
            for i in range(n - 1, -1, -1): cnt = np.where(a[i], cnt + 1, 0); o[i] = np.minimum(o[i], cnt)
            return d
        dxx, dyy = run(m, 1), run(m, 0)
        sl = np.zeros((L, WID, 4), np.uint8)
        yy, xx = np.nonzero(m)
        for y, x in zip(yy, xx):
            if not above[y, x] and top[y, x, 3] > 128: c = top[y, x]
            elif dxx[y, x] <= dyy[y, x]: c = side[z, y]
            else: c = (front if y >= L // 2 else back)[z, x if y >= L // 2 else WID - 1 - x]
            if c[3] < 128: c = side[z, y] if side[z, y, 3] > 128 else (150, 170, 176, 255)
            sl[y, x] = (c[0], c[1], c[2], 255)
        x0 = zi * S + C - WID // 2; y0 = C - L // 2
        strip[y0:y0 + L, x0:x0 + WID] = sl
    Image.fromarray(strip, 'RGBA').save('assets/next/bus3d.png', optimize=True)
    json.dump({'s': S, 'n': H, 'squash': SQUASH}, open('assets/next/bus3d.json', 'w'))
    print('bus3d: slices', H, 'of', S, 'x', S, '| body', L, 'long', WID, 'wide')
    # a check picture: the stack turned to four ways, the way the game turns it
    chk = Image.new('RGBA', ((S + 8) * 4, S + H + 8), (70, 80, 120, 255)); st = Image.fromarray(strip, 'RGBA')
    for k, ang in enumerate([90, 60, 0, 180]):
        for zi in range(H):
            s = st.crop((zi * S, 0, zi * S + S, S)).rotate(ang, Image.NEAREST)
            s = s.resize((S, max(1, round(S * SQUASH))), Image.NEAREST)
            chk.alpha_composite(s, (k * (S + 8) + 4, 4 + H - zi + (S - s.height) // 2))
    chk.resize((chk.width * 3, chk.height * 3), Image.NEAREST).save(ART + '_bus3d.png')


if __name__ == '__main__':
    main()
