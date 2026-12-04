"""THE KRAKEN AND PRINCE KORAL (2 Dec 2026, World Update 3, batch 4): everything kraken.js draws that is modelled in code.

His words: "get a kraken design from nano banana pro for the inspiration, then make it in the sprite stacking style". His pick (2 Dec): concept C
(../mafia2-art/kraken/concepts/kraken-c.png): a purple mantle mottled with acid green, a crust of pale barnacles on the top of the head, a huge
yellow-green eye with a black slit, purple arms with pale pink undersides and rows of suckers. Prince Koral: concept C revised (koral-c2.png):
a great crab, purple shell with LIGHT BLUE-GREY STONE plates, GREEN MOSS on them and hanging off the rim, barnacles, a little coral, an amethyst in
his brow, glowing purple eyes and a purple glow along his shell's edge.

  assets/kraken/head.png    THE MANTLE AND HEAD, a sprite stack (S x S slices, wrapped into bands of COLS slices so the strip stays narrow).
                            Its eyes are NOT in the model: kraken.js draws them over it (eye.png) where the json says they are, so they can open.
  assets/kraken/eye.png     the eye opening: EYE_N frames, shut to wide, its lids purple
  assets/kraken/segs.png    THE ARMS: round segments, one row a size (r = 1 .. RMAX): navy outline disc, three back variants (plain, green-spotted,
                            mottled; each with the wet glint), the pale belly, a sucker. kraken.js lays them along a moving curve, base to tip,
                            the outline of every segment first and then every fill, so a whole arm has one clean navy line round it.
  assets/kraken/koral.png   PRINCE KORAL, a sprite stack (wrapped like the head)
  assets/kraken/kraken.json sizes, the eyes' places in the head, the segment sheet's layout
  assets/kraken/head-front.png, koral-front.png   (2 Dec, memory) THE FRONT BAKES: the head and Koral are only ever seen from the front, so the phone
                            no longer loads their whole slice strips (head.png alone is 11.5 MB decoded) to turn them: these are the same stacks turned
                            here (bake(): the same loop as kraken.js krBake), the head at FRONT_A (front and one step either way, for its sway), Koral front.
                            head.png / koral.png stay as the models' source.
  assets/kraken/debris.png  her wreckage for the near-death close-up (planks, a mast piece with its sail, a barrel, a crate, rope, a lantern, a piece of
                            hull): see debris() for how the AI picture was read
  eye.png has two rows: the yellow-green eye, and the same eye RED (the kraken enraged).

The same shading as the game's stacks (make_pets / make_crab): three tones a colour (light top = nothing over it, dark = the bottom third of that
colour's own height, mid otherwise), one navy line round the turned picture (kraken.js does that when it bakes an angle).
x = across, y = along (the FACE points DOWN, +y), z = up.
Run from the mafia2 folder:  python -I tools/make_kraken.py [check]   (check: turntables in ../mafia2-art/kraken/)
                             python -I tools/make_kraken.py front   (only the front bakes and the eye sheet, from the strips already made)
"""
import json, math, os, sys
import numpy as np
from PIL import Image

OUT, ART = 'assets/kraken/', '../mafia2-art/kraken/'
os.makedirs(OUT, exist_ok=True)
SQUASH = 0.55
NAVY = (1, 3, 46)
COLS = 16


def hexc(*hs):
    return [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in hs]


# ---------------------------------------------------------------- palette (read off concept C)
PURP = hexc('#2e1858', '#4d2c8c', '#7650c0')         # his skin
PURP2 = hexc('#3c2272', '#6640a8', '#9470d8')        # the paler mottling
GREEN = hexc('#3d6a1c', '#78b82e', '#b8e650')        # the acid-green blotches
BARN = hexc('#8a7c62', '#c9bb98', '#ece2c4')         # barnacles
BROW = hexc('#24124a', '#3e2478', '#5a3a9a')         # brow ridges, the dark around the eyes
BELLY = hexc('#9a5a80', '#c890b0', '#ecc4d8')        # the arms' undersides
SUCK = hexc('#7a3e66', '#b07898', '#f4d8e6')
# Koral (koral-c2)
KSHELL = hexc('#3a1c6c', '#5e34a4', '#8656d0')
KSTONE = hexc('#6a7a8c', '#9eb0c2', '#d0dcea')       # light blue-grey stone
KMOSS = hexc('#2f5e2a', '#4f9a3c', '#8ad060')
KCRYS = hexc('#7a2ad0', '#b860ff', '#f0c8ff')
KCORAL = hexc('#a04a5a', '#e07880', '#ffb8b0')
GLOW = (214, 150, 255)
EYEG = (255, 170, 255)
HOLE = (40, 30, 40)

MATS = []          # material id -> ramp (or a fixed colour: a 3-tuple of ints, never shaded)


def mat(ramp):
    MATS.append(ramp); return len(MATS)        # 0 = empty


def noise3(x, y, z, f, seed):
    """a smooth steady value noise (sum of a few sines): the same every run"""
    r = np.zeros(np.broadcast(x, y, z).shape)
    for i, (a, b, c, w) in enumerate([(1.0, 1.7, .6, 1), (2.3, .7, 1.9, .55), (.9, 2.9, 2.2, .35), (3.7, 2.1, 1.3, .25)]):
        r += w * np.sin((x * a + y * b * .8 + z * c * .9) * f + seed * (i + 1) * 1.37) * np.sin((x * b * .6 - y * c + z * a) * f * .9 + seed * 2.1 + i)
    return r


def ell(X, Y, Z, c, r):
    return ((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((Z - c[2]) / r[2]) ** 2 <= 1


TOPN = .5


def shade(M, by_normal=True):
    """M[z, y, x] = material ids -> list of RGBA slices with the game's three tones. by_normal: the tone from how much the surface faces UP
    (light: facing up, dark: facing down, mid: the sides), worked out from the smoothed shape, so a big round body reads as round from every
    angle (it only depends on up/down, so it turns with the stack correctly). Else the plain stack rule (top = nothing over it, low third = dark)."""
    n, S = M.shape[0], M.shape[1]; out = np.zeros((n, S, S, 4), np.uint8)
    occ = M > 0; above = np.zeros_like(occ); above[:-1] = occ[1:]
    zz = np.arange(n)[:, None, None] * np.ones((1, S, S), int)
    if by_normal:
        from scipy import ndimage as nd
        f = nd.gaussian_filter(occ.astype(np.float32), 2.0); gz, gy, gx = np.gradient(f); L = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-6; nz = -gz / L
    for mid in np.unique(M[M > 0]):
        ramp = MATS[mid - 1]; sel = M == mid
        if isinstance(ramp, tuple):
            out[sel] = ramp + (255,); continue
        if by_normal:
            top = sel & ((nz > TOPN) | ~above & (nz > .2)); low = sel & ~top & (nz < -.28)
        else:
            zs = zz[sel]; lo, hi = zs.min(), zs.max()
            top = sel & ~above; low = sel & ~top & ((zz - lo) / max(1, hi - lo) < .34) if hi > lo else np.zeros_like(sel)
        mid_ = sel & ~top & ~low
        out[top] = ramp[2] + (255,); out[low] = ramp[0] + (255,); out[mid_] = ramp[1] + (255,)
    return [Image.fromarray(out[z]) for z in range(n)]


def wrap_strip(slices, S, cols=COLS):
    n = len(slices); bands = (n + cols - 1) // cols; im = Image.new('RGBA', (S * cols, S * bands), (0, 0, 0, 0))
    for z, s in enumerate(slices): im.paste(s, ((z % cols) * S, (z // cols) * S))
    return im


def bake(slices, S, deg, pad=4):
    """the same stacking as kraken.js krBake / index.html stackFrame: turn, squash, lift a pixel a slice, one navy line round it"""
    n = len(slices); h = int(S * SQUASH + .5); W, H = S + pad, h + n + pad; out = Image.new('RGBA', (W, H), (0, 0, 0, 0))   # (h: rounded the way JS Math.round does)
    for z, s in enumerate(slices):
        if not s.getbbox(): continue
        r = s.rotate(-deg, Image.NEAREST).resize((S, h), Image.NEAREST)
        out.alpha_composite(r, (pad // 2, H - 2 - h - z))
    a = np.asarray(out).copy(); al = a[..., 3] >= 60; e = np.zeros_like(al)
    e[1:] |= al[:-1]; e[:-1] |= al[1:]; e[:, 1:] |= al[:, :-1]; e[:, :-1] |= al[:, 1:]; e &= ~al
    a[e] = NAVY + (255,); return Image.fromarray(a)


# ================================================================ THE HEAD
HS = 150; HC = HS // 2


def head():
    """the mantle leans back and up from a broad head; two eye bulges at the front corners; brow ridges; the eight arm roots round the bottom
    (they go under the water); the barnacle crust on the top of the mantle, to his right (concept C)"""
    n = 128; Z, Y, X = np.mgrid[0:n, 0:HS, 0:HS].astype(float); M = np.zeros((n, HS, HS), np.uint8)
    skin = mat(PURP); pale = mat(PURP2); grn = mat(GREEN); brow = mat(BROW); barn = mat(BARN); hole = mat(HOLE)
    body = ell(X, Y, Z, (HC, 92, 28), (50, 36, 30))                                            # the head (the face end)
    for k in np.linspace(0, 1, 9):                                                             # the mantle: a run of balls leaning back
        body |= ell(X, Y, Z, (HC + 3 * k, 86 - 44 * k, 38 + 62 * k), (44 - 8 * k * k + 6 * math.sin(k * 3.1), 40 - 4 * k, 34 + 4 * math.sin(k * 3.1)))
    body |= ell(X, Y, Z, (HC, 40, 104), (32, 30, 22))                                          # the round end of the mantle
    for s in (-1, 1):
        body |= ell(X, Y, Z, (HC + s * 40, 100, 34), (15, 15, 15))                              # eye bulges
    for i in range(8):                                                                          # arm roots, splayed out round the bottom
        a = i / 8 * math.tau + .2; L = 1
        for k in np.linspace(0, 1, 6):
            body |= ell(X, Y, Z, (HC + math.cos(a) * (30 + 40 * k), 86 + math.sin(a) * (24 + 30 * k), 10 - 8 * k), (14 - 6 * k, 14 - 6 * k, 9 - 4 * k))
    body &= Z >= 0
    M[body] = skin
    # the mottling: green blotches and pale patches on the skin (on the surface and a voxel in, so the top view keeps them)
    nz = noise3(X, Y, Z, .13, 3.0); nz2 = noise3(X, Y, Z, .23, 7.0)
    M[body & (nz > .74)] = grn; M[body & (nz < -.55) & (nz2 > .05)] = pale
    M[body & (nz2 > 1.0)] = grn
    # brows: a dark heavy ridge over each eye, and a dark ring round where the eye sits
    for s in (-1, 1):
        rid = ell(X, Y, Z, (HC + s * 36, 104, 47), (17, 10, 6)); M[rid] = brow
        ring = ell(X, Y, Z, (HC + s * 44, 106, 35), (12, 9, 12)) & body; M[ring] = brow
        M[ell(X, Y, Z, (HC + s * 47, 110, 35), (7, 6, 8))] = 0                                 # the socket: kraken.js puts the eye in it
    # the barnacles: a crust on the top of the mantle to his right, big ones and small (a cone of shell, a dark hole on top)
    rng = np.random.RandomState(4)
    spots = [(HC + 22, 58, 0, 8, 9), (HC + 32, 70, 0, 7, 8), (HC + 14, 48, 0, 6, 7), (HC + 28, 46, 0, 5, 6), (HC + 6, 62, 0, 5, 5), (HC + 38, 56, 0, 4, 5), (HC - 10, 30, 0, 6, 7), (HC - 22, 44, 0, 4, 4),
             (HC + 20, 80, 0, 4, 4), (HC + 40, 84, 0, 3, 3), (HC - 30, 70, 0, 3, 3), (HC + 2, 36, 0, 4, 5)]
    occ = M > 0; topz = np.where(occ.any(0), n - 1 - np.argmax(occ[::-1], axis=0), -1)
    for (bx, by, _, r, h) in spots:
        z0 = topz[by, bx]
        if z0 < 0: continue
        for dz in range(h):
            rr = r * (1 - .35 * dz / h)
            sel = ((X[0] - bx) ** 2 + (Y[0] - by) ** 2 <= rr * rr)
            M[min(n - 1, z0 - 1 + dz)][sel] = barn
        holer = max(1, r * .45); M[min(n - 1, z0 - 2 + h)][((X[0] - bx) ** 2 + (Y[0] - by) ** 2 <= holer * holer)] = hole
    eyes = [[s * 47, 110 - HC, 35] for s in (-1, 1)]                                           # the eye in each socket (from the middle of the slice), and which way it looks
    return M, {'eyes': eyes, 'norm': [[-.8, .6, 0], [.8, .6, 0]]}


# ================================================================ THE EYE (opening) | the arms' segments
EYE_N = 8


def eye_frames(red=False):
    """the eye, 25 x 21: a glowing yellow-green ball with a black slit, a bright rim; the lids (his purple, a dark edge) part from shut to wide
    (red: the same eye blood red, his rage)"""
    W, H = 25, 21; fr = []
    C3 = [(150, 16, 20, 255), (226, 44, 34, 255), (255, 140, 96, 255)] if red else [(120, 170, 30, 255), (184, 230, 60, 255), (232, 255, 120, 255)]
    yy, xx = np.mgrid[0:H, 0:W]; cx, cy = 12, 10; d = np.hypot((xx - cx) / 11.5, (yy - cy) / 9.5)
    for f in range(EYE_N):
        a = np.zeros((H, W, 4), np.uint8); ball = d <= 1
        a[ball] = C3[0]; a[d <= .86] = C3[1]; a[d <= .62] = C3[2]
        slit = (np.abs(xx - cx) <= (1 if f < EYE_N - 1 else 1.5)) & (np.abs(yy - cy) <= 7) & ball; a[slit] = (14, 8, 20, 255)
        a[(yy == cy - 4) & (xx >= cx + 3) & (xx <= cx + 5) & ball] = (255, 255, 255, 255)           # the wet glint
        a[(yy == cy - 3) & (xx == cx + 4)] = (255, 255, 255, 255)
        k = f / (EYE_N - 1); op = 9.5 * k                                                            # how far each lid has opened
        top = (yy < cy - op * (1 - ((xx - cx) / 13) ** 2)) & (d <= 1.12); bot = (yy > cy + op * .8 * (1 - ((xx - cx) / 13) ** 2)) & (d <= 1.12)
        lid = top | bot; a[lid] = PURP[1] + (255,); a[lid & (d > .95)] = PURP[0] + (255,)
        edge = lid & ~(np.roll(lid, 1, 0) & np.roll(lid, -1, 0)); a[edge & ~(d > 1.08)] = BROW[0] + (255,)
        a[(d > 1) & ~lid] = 0
        al = a[..., 3] > 0; e = np.zeros_like(al); e[1:] |= al[:-1]; e[:-1] |= al[1:]; e[:, 1:] |= al[:, :-1]; e[:, :-1] |= al[:, 1:]; e &= ~al; a[e] = NAVY + (255,)
        fr.append(Image.fromarray(a))
    sheet = Image.new('RGBA', (W * EYE_N, H)); [sheet.paste(f, (i * W, 0)) for i, f in enumerate(fr)]
    if not red:
        rs, _ = eye_frames(True); both = Image.new('RGBA', (W * EYE_N, H * 2)); both.paste(sheet, (0, 0)); both.paste(rs, (0, H)); sheet = both
    return sheet, {'w': W, 'h': H, 'n': EYE_N, 'rows': 2}


RMAX = 16
SEG_KINDS = ['line', 'dark', 'mid', 'light', 'spot', 'spotL', 'belly', 'bellyL', 'suck', 'stoneD', 'stoneM', 'stoneL']   # (2 Dec: + Koral's stone arm, his reach)


def disc(r):
    D = 2 * r + 3; yy, xx = np.mgrid[0:D, 0:D]; c = D // 2; return yy, xx, c, np.hypot(xx - c, yy - c)


def seg_sheet():
    """one row a radius r (1 .. RMAX), each a FLAT disc of one tone: [navy line (r + 1) | skin dark | mid | light | green spot | spot light | belly | belly light |
    a sucker (a pale rim round a dark cup)]. kraken.js lays the same kind for every segment of a run before the next kind (all the dark discs, then the mid
    ones a little up and left and smaller, then the light ones), so a whole arm is ONE smooth tube, lit from above, never a row of balls."""
    tones = [NAVY, PURP[0], PURP[1], PURP[2], GREEN[1], GREEN[2], BELLY[1], BELLY[2]]
    D = 2 * RMAX + 3; sheet = np.zeros((D * RMAX, D * len(SEG_KINDS), 4), np.uint8); STONE_ARM = hexc('#4a687e', '#7a9cb2', '#b4d4e2')   # (Koral's stone, KSTONE)
    for r in range(1, RMAX + 1):
        yy, xx, c, d = disc(r); row = (r - 1) * D
        for k, col in enumerate(tones):
            a = np.zeros(d.shape + (4,), np.uint8); a[d <= (r + .9 if k == 0 else r + .25)] = tuple(col) + (255,)
            sheet[row:row + a.shape[0], k * D:k * D + a.shape[1]] = a
        a = np.zeros(d.shape + (4,), np.uint8)
        if r >= 2:
            a[d <= r + .25] = SUCK[2] + (255,); a[d <= r - .7] = SUCK[1] + (255,); a[d <= max(.5, r * .45)] = SUCK[0] + (255,)
        else:
            a[d <= 1.2] = SUCK[2] + (255,); a[c, c] = SUCK[0] + (255,)
        k = len(tones); sheet[row:row + a.shape[0], k * D:k * D + a.shape[1]] = a
        for j, col in enumerate(STONE_ARM):
            a = np.zeros(d.shape + (4,), np.uint8); a[d <= r + .25] = tuple(col) + (255,); k = len(tones) + 1 + j; sheet[row:row + a.shape[0], k * D:k * D + a.shape[1]] = a
    return Image.fromarray(sheet), {'rmax': RMAX, 'cell': D, 'kinds': SEG_KINDS}


# ================================================================ PRINCE KORAL (koral-c2, his pick: concept C with more light blue-grey stone and green moss)
KS = 132; KCc = KS // 2          # (2 Dec: 120 -> 132, his claws' pincers ran off the grid's front edge and were cut away)
KSTONE = hexc('#4a687e', '#7a9cb2', '#b4d4e2')       # light blue-grey stone (his note)
KSEAM = hexc('#2c3e52', '#3e566c', '#56748a')        # the cracks between the stone tiles
KCOR2 = hexc('#6a4038', '#a06a58', '#d09a84')        # dry coral fans
WHITE = hexc('#a8a8c8', '#e0e0f0', '#ffffff')


def claw_into(M, lx, ly, lz, s, opn, shell, stone, moss, tip):
    """one of his claws, in coordinates from its wrist (unscaled: the caller scales and tilts them): a stone-crusted purple palm and two pincer fingers that
    curve in to white tips, splayed opn either way (seen from above they read as a pincer, open or shut)"""
    body = ell(lx, ly, lz, (0, 6, 1), (11, 12, 9)); M[body] = shell
    M[body & (noise3(lx, ly, lz, .3, 2 + s) > .55)] = stone; M[body & (noise3(lx, ly, lz, .35, 6 + s) > .95)] = moss
    for sg in (-1, 1):
        th = sg * (opn + .06); ct, st = math.cos(th), math.sin(th); hx0 = sg * 4.0
        for k in range(15):
            t = k / 14; dx, dy = -sg * 3.2 * t * t, 15 * t; x_ = dx * ct + dy * st; y_ = -dx * st + dy * ct; r = 4.8 - 2.8 * t
            M[ell(lx, ly, lz, (hx0 + x_, 13 + y_, 1 - 1.6 * t), (r, r, r * .85))] = tip if k >= 12 else shell
            if k in (5, 8, 10): M[ell(lx, ly, lz, (hx0 + x_ - sg * r * .9, 13 + y_, 1 - 1.6 * t), (1.1, 1.1, 1.1))] = tip   # teeth on its inside


def koral(skip=0):
    """koral-c2: a broad dome of LIGHT BLUE-GREY STONE tiles with dark cracks, a purple band of living shell over the middle from brow to tail, a glowing
    purple line round the shell's edge, clumps of GREEN MOSS on the stone and moss hanging off the rim in drips, dry coral fans and barnacles on top, a big
    amethyst in his brow, two purple eye stalks, glowing eyes under the front rim, two big claws held forward (stone arms, purple pincers with white tips,
    moss dripping off them), four stone legs a side with purple feet (down into the water: he rises out of it)"""
    n = 64; Z, Y, X = np.mgrid[0:n, 0:KS, 0:KS].astype(float); M = np.zeros((n, KS, KS), np.uint8)
    shell = mat(KSHELL); stone = mat(KSTONE); seam = mat(KSEAM); moss = mat(KMOSS); crys = mat(KCRYS); coral = mat(KCOR2); barn = mat(BARN); hole = mat(HOLE)
    glow = mat(GLOW); eye = mat(EYEG); dark = mat(BROW); tip = mat(WHITE)
    cz = 22; CY = 54
    dome = ell(X, Y, Z, (KCc, CY, cz), (44, 34, 18)) & (Z >= cz - 3)
    under = ell(X, Y, Z, (KCc, CY + 2, cz - 3), (38, 28, 8))
    M[under] = dark; M[dome] = stone
    tx = (X - KCc) * .9 + (Y - CY) * .25; ty = (Y - CY) * .9 - (X - KCc) * .2                      # stone tiles: cracks on a slightly wobbly grid
    wob = noise3(X, Y, Z, .2, 1.0) * 1.6
    cr = dome & ((np.abs(((tx + wob) % 11) - 5.5) > 4.8) | (np.abs(((ty - wob) % 10) - 5) > 4.4))
    M[cr] = seam
    band = dome & (np.abs(X - KCc + 2 * np.sin((Y - CY) * .12)) < 8.5); M[band] = shell              # the purple band of living shell
    rim = dome & (Z <= cz - 1) & (((X - KCc) / 44) ** 2 + ((Y - CY) / 34) ** 2 > .86); M[rim] = glow   # the glowing edge
    mn = noise3(X, Y, Z, .17, 9.0)
    M[dome & ~band & ~rim & (mn > .62)] = moss
    for i in range(34):                                                                                 # moss drips off the rim
        a = i / 34 * math.tau; px_, py_ = KCc + math.cos(a) * 43, CY + math.sin(a) * 33
        if math.sin(a) < -.55 or (i * 7) % 5 == 0: continue
        L = 2 + int(5 * (.5 + .5 * math.sin(i * 2.7)))
        for dz in range(L): M[max(0, int(cz - 3 - dz)), int(round(py_)), int(round(px_))] = moss
    occ = M > 0; topz = np.where(occ.any(0), n - 1 - np.argmax(occ[::-1], axis=0), -1)
    for (bx, by, r) in [(KCc + 24, 52, 3), (KCc + 28, 58, 2), (KCc + 20, 62, 2), (KCc - 26, 60, 3), (KCc - 30, 50, 2), (KCc + 12, 70, 2), (KCc - 14, 72, 2), (KCc + 30, 44, 2)]:
        z0 = topz[by, bx]
        for dz in range(3): M[z0 + dz][((X[0] - bx) ** 2 + (Y[0] - by) ** 2 <= (r - dz * .4) ** 2)] = barn
        M[z0 + 2][((X[0] - bx) ** 2 + (Y[0] - by) ** 2 <= 1)] = hole
    for (bx, by, h) in [(KCc + 22, 36, 10), (KCc + 30, 40, 8), (KCc - 20, 40, 9), (KCc - 28, 46, 7)]:     # dry coral fans: a trunk, twigs out both ways
        z0 = topz[by, bx]
        for dz in range(h):
            M[z0 + dz, by, bx] = coral
            if dz > 2 and dz % 2 == 0:
                w = min(4, 1 + (dz - 2) // 2)
                for k in range(1, w + 1): M[min(n - 1, z0 + dz + k // 2), by, bx + k] = coral; M[min(n - 1, z0 + dz + k // 2), by, bx - k] = coral
    # the amethyst in his brow
    by0 = CY + 30; z0 = topz[by0, KCc]
    for dz in range(20):
        w = 4 if dz < 6 else 3 if dz < 12 else 2 if dz < 17 else 1
        M[z0 - 3 + dz, by0 - w + 1:by0 + w, KCc - w:KCc + w + 1] = crys
    for s in (-1, 1):                                                                                   # eye stalks (purple, either side of the gem) and the eyes under the rim
        for dz in range(9): M[cz + dz, CY + 33, KCc + s * 7:KCc + s * 7 + s * 2:s] = shell
        M[ell(X, Y, Z, (KCc + s * 10, CY + 35, cz - 2), (3.5, 2.5, 2.5))] = eye
    for s in (-1, 1):                                                                                   # claws held forward: stone arms, purple pincers, white tips
        sh = (KCc + s * 34, CY + 22, cz - 5); el = (KCc + s * 44, CY + 36, cz - 6); hand = (KCc + s * 34, CY + 48, cz - 4)
        if s == skip:                                                                                    # (the one that reaches for you: only his upper arm stays on him)
            for k in np.linspace(0, 1, 10): M[ell(X, Y, Z, [sh[i] + (el[i] - sh[i]) * k for i in range(3)], (6, 6, 6))] = stone
            continue
        for (a_, b_, r0) in [(sh, el, 6), (el, hand, 6)]:
            for k in np.linspace(0, 1, 10): M[ell(X, Y, Z, [a_[i] + (b_[i] - a_[i]) * k for i in range(3)], (r0, r0, r0))] = stone
        claw_into(M, X - hand[0], Y - hand[1], Z - hand[2], s, .12, shell, stone, moss, tip)
        for k in range(6): M[max(0, hand[2] - 8 - k), int(hand[1] + 4 + k % 3), int(hand[0] - s * 3 + k)] = moss
    for s in (-1, 1):                                                                                   # legs: stone, purple feet, out and down into the water
        for i in range(4):
            a0 = (KCc + s * 36, CY - 12 + i * 9, cz - 4); a1 = (KCc + s * 52, CY - 20 + i * 12, cz + 9); a2 = (KCc + s * 64, CY - 26 + i * 15, 0)
            for (p, q, r0, col) in ((a0, a1, 4, stone), (a1, a2, 3.2, None)):
                for k in np.linspace(0, 1, 9): M[ell(X, Y, Z, [p[j] + (q[j] - p[j]) * k for j in range(3)], (r0, r0, r0))] = col if col else (stone if k < .45 else shell)
    M[Z < 0] = 0
    return M, {'eyes': [[s * 10, CY + 35 - KCc, cz - 2] for s in (-1, 1)], 'gem': [0, int(by0 - KCc), int(z0 + 6)],
               'arm': {'sh': [KCc + 34, CY + 22, cz - 5], 'el': [KCc + 44, CY + 36, cz - 6], 'hand': [KCc + 34, CY + 48, cz - 4]}}


# ---------------------------------------------------------------- HIS CLAW, REACHING (2 Dec, his note: "make him come up, say his line, then he is about to grab
# you and the eyes start to close"): his right claw on its own, the same voxels as on him, made again at each size it is seen as it comes at you (never a
# scaled picture: each size is built in voxels and baked, so its pixels stay the game's), the jaws opening as it comes and starting to close at the end,
# its tips dipping toward you. Frame 0 is exactly the claw on him (koral-front.png frame 0): kraken.js swaps to koral-front frame 1 (him without it) and
# this claw takes over from there.
CLAW_F = [(1.0, .12, 0.0), (1.12, .2, .04), (1.28, .3, .08), (1.48, .4, .12), (1.72, .48, .16), (2.0, .52, .2), (2.32, .5, .24), (2.66, .38, .28), (3.0, .2, .3)]


def claw_frames(km):
    shell = mat(KSHELL); stone = mat(KSTONE); moss = mat(KMOSS); tip = mat(WHITE)
    out, meta = [], []
    for (sc, opn, pitch) in CLAW_F:
        R = int(math.ceil(34 * sc)); n = int(math.ceil(28 * sc)); Z, Y, X = np.mgrid[0:n, 0:2 * R, 0:2 * R].astype(float)
        hx, hy, hz = R, int(R * .55), int(n * .5)                                             # the wrist (the hand point on him) in this grid
        cpi, spi = math.cos(pitch), math.sin(pitch)
        # claw-local coordinates, unscaled: rotate the grid back by the pitch about the wrist (tips dip toward you: +y forward goes down in z)
        lx_, ly0, lz0 = (X - hx) / sc, (Y - hy) / sc, (Z - hz) / sc
        ly_ = ly0 * cpi - lz0 * spi; lz_ = ly0 * spi + lz0 * cpi
        M = np.zeros(Z.shape, np.uint8)
        for k in np.linspace(0, 1, 6): M[ell(lx_, ly_, lz_, [10 * (1 - k) * .35, -12 * (1 - k) * .35, -2 * (1 - k) * .35], (6, 6, 6))] = stone   # the wrist
        claw_into(M, lx_, ly_, lz_, 1, opn, shell, stone, moss, tip)
        for k in range(6): M[ell(lx_, ly_, lz_, (-3 + k, 4 + k % 3, -8 - k), (.7, .7, .7))] = moss
        M[Z < 0] = 0
        sl = shade(M); im = bake(sl, 2 * R, 0); bb = im.getbbox(); im = im.crop(bb)
        h = int(2 * R * SQUASH + .5); H = h + len(sl) + 4
        ax, ay = 2 + hx - bb[0], (H - 2 - h - hz + hy * SQUASH) - bb[1]                           # the wrist in the cropped frame
        out.append(im); meta.append([im.width, im.height, round(ax, 1), round(ay, 1), sc])
    W = sum(i.width + 2 for i in out); Hm = max(i.height for i in out); sheet = Image.new('RGBA', (W, Hm), (0, 0, 0, 0)); x = 0
    for i, f in enumerate(out): sheet.paste(f, (x, 0)); meta[i] = [x, 0] + meta[i]; x += f.width + 2
    sheet.save(OUT + 'koral-claw.png', optimize=True)
    return {'f': meta}


# ================================================================ the front bakes (2 Dec: memory)
FRONT_A = [47, 0, 1]          # the head: front, and one step (of 48) either way


def unwrap(path, S, n, cols=COLS):
    im = Image.open(path).convert('RGBA'); return [im.crop(((z % cols) * S, (z // cols) * S, (z % cols) * S + S, (z // cols) * S + S)) for z in range(n)]


def front(J, K2=None):
    """head-front.png: the head turned to FRONT_A, side by side; koral-front.png: Koral front (and, beside it, Koral with his right claw away: K2, his
    reach). Each frame's json: w, h, gy (where the stack's middle sits)"""
    for name, S, angs in (('head', HS, FRONT_A), ('koral', KS, [0])):
        D = J[name]; sl = unwrap(OUT + name + '.png', S, D['n']); fr = [bake(sl, S, a * 7.5) for a in angs]; W, H = fr[0].size
        if name == 'koral' and K2 is not None:
            f2 = bake(K2, S, 0); f3 = Image.new('RGBA', (W, H)); f3.paste(f2, (0, H - f2.height)); fr.append(f3)
            h = int(S * SQUASH + .5); A = D.get('arm')
            if A: D['armF'] = {k: [2 + v[0], round(H - 2 - h - v[2] + v[1] * SQUASH, 1)] for k, v in A.items()}
        sheet = Image.new('RGBA', (W * len(fr), H), (0, 0, 0, 0))
        for i, f in enumerate(fr): sheet.paste(f, (i * W, 0))
        sheet.save(OUT + name + '-front.png', optimize=True); h = int(S * SQUASH + .5)
        J[name + 'F'] = {'w': W, 'h': H, 'gy': H - 2 - h / 2, 'a': angs}


# ================================================================ HER WRECKAGE (the near-death close-up)
DEB_SRC = ART + 'debris/gen-a.png'     # Nano Banana (Higgsfield, asked for Pro, came back nano_banana_2), made as an EDIT of debris/_anchor.png: the game's own barrel,
                                       # crates and driftwood at 8 px a game pixel on flat #00FF00, so it drew on their grid (the barrel comes back exactly 43 x 32)
DEB_PICK = [(50, 9), (96, 4), (124, 1), (56, 35), (99, 36), (59, 64), (98, 62), (121, 59)]   # plank, nailed planks, mast + sail, barrel, crate, rope, lantern, hull piece


def debris(J):
    """read on the AI's own grid (one sample at the middle of each of its cells: 160 cells across), green keyed off, each piece its own connected shape"""
    from scipy import ndimage as nd
    im = np.asarray(Image.open(DEB_SRC).convert('RGB')).astype(int); H, W, _ = im.shape; p = W / 160; gh = int(H / p)
    ys = ((np.arange(gh) + .5) * p).astype(int); xs = ((np.arange(160) + .5) * p).astype(int); g = im[ys][:, xs]
    a = np.zeros((gh, 160, 4), np.uint8); a[..., :3] = g; a[..., 3] = 255
    r_, g_, b_ = g[..., 0], g[..., 1], g[..., 2]; a[(g_ > 170) & (r_ < 140) & (b_ < 140) & (g_ - r_ > 80)] = 0
    lab, n = nd.label(a[..., 3] > 0, structure=np.ones((3, 3))); objs = nd.find_objects(lab); pieces = []
    for (x0, y0) in DEB_PICK:
        k = next(i for i, sl in enumerate(objs) if sl and sl[1].start == x0 and sl[0].start == y0); sl = objs[k]; c = a[sl].copy(); c[lab[sl] != k + 1] = 0; pieces.append(Image.fromarray(c))
    Wt = sum(q.width for q in pieces) + len(pieces) * 2; Ht = max(q.height for q in pieces); sheet = Image.new('RGBA', (Wt, Ht), (0, 0, 0, 0)); x = 0; rects = []
    for q in pieces: sheet.paste(q, (x, 0)); rects.append([x, 0, q.width, q.height]); x += q.width + 2
    sheet.save(OUT + 'debris.png', optimize=True); J['debris'] = rects


# ================================================================ main
def zspan(sl):
    zs = [z for z, im in enumerate(sl) if im.getbbox()]; return [min(zs), max(zs)]


def main():
    if 'front' in sys.argv:
        J = json.load(open(OUT + 'kraken.json')); ey, em = eye_frames(); ey.save(OUT + 'eye.png'); J['eye'] = em; front(J); debris(J)
        json.dump(J, open(OUT + 'kraken.json', 'w'), separators=(',', ':')); print(J); return
    if 'koral' in sys.argv:                                                                   # (only Koral, his reach and the front bakes: the head's strip is left)
        J = json.load(open(OUT + 'kraken.json')); MATS.clear(); globals()['TOPN'] = .74
        K, km = koral(); ks = shade(K); ks = ks[:zspan(ks)[1] + 1]; wrap_strip(ks, KS).save(OUT + 'koral.png', optimize=True); J['koral'] = {'s': KS, 'n': len(ks), **km}
        K2, _ = koral(1); k2 = shade(K2)[:len(ks)]; J['claw'] = claw_frames(km); front(J, k2)
        sg, sm = seg_sheet(); sg.save(OUT + 'segs.png'); J['segs'] = sm
        json.dump(J, open(OUT + 'kraken.json', 'w'), separators=(',', ':')); print({k: J[k] for k in ('koral', 'koralF', 'claw')}); return
    J = {'squash': SQUASH, 'cols': COLS}
    M, hm = head(); hs = shade(M); hs = hs[:zspan(hs)[1] + 1]
    wrap_strip(hs, HS).save(OUT + 'head.png', optimize=True); J['head'] = {'s': HS, 'n': len(hs), **hm}
    ey, em = eye_frames(); ey.save(OUT + 'eye.png'); J['eye'] = em
    sg, sm = seg_sheet(); sg.save(OUT + 'segs.png'); J['segs'] = sm
    MATS.clear()
    global TOPN; TOPN = .74
    K, km = koral(); ks = shade(K); ks = ks[:zspan(ks)[1] + 1]
    wrap_strip(ks, KS).save(OUT + 'koral.png', optimize=True); J['koral'] = {'s': KS, 'n': len(ks), **km}
    K2, _ = koral(1); k2 = shade(K2)[:len(ks)]; J['claw'] = claw_frames(km)
    front(J, k2); debris(J)
    json.dump(J, open(OUT + 'kraken.json', 'w'), separators=(',', ':')); print(J)
    if 'check' in sys.argv:
        bg = (24, 30, 52, 255)
        for name, sl, S in (('head', hs, HS), ('koral', ks, KS)):
            fr = [bake(sl, S, d) for d in range(0, 360, 30)]; W, H = fr[0].size
            c = Image.new('RGBA', (W * 6, H * 2), bg)
            for i, f in enumerate(fr): c.alpha_composite(f, ((i % 6) * W, (i // 6) * H))
            c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(ART + f'_turntable-{name}.png')
        big = Image.new('RGBA', (sg.width * 4, sg.height * 4)); big = sg.resize((sg.width * 4, sg.height * 4), Image.NEAREST); bb = Image.new('RGBA', big.size, bg); bb.alpha_composite(big); bb.save(ART + '_check-segs.png')
        e = ey.resize((ey.width * 8, ey.height * 8), Image.NEAREST); eb = Image.new('RGBA', e.size, bg); eb.alpha_composite(e); eb.save(ART + '_check-eye.png')


if __name__ == '__main__':
    main()
