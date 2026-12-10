"""THE BUS GHOSTS, v2 (9 Dec 2026). His note on v1 (PixelLab, eye-level view): "the characters are front on and do not look like our character style at all. redo this".
Made now the way Captain Blight was (tools/make_pirate.py people(), v3): Nano Banana EDITS OF THE CAST ITSELF. An anchor = one real cast member's four views at
true size (12 screen px a game px) on pure green; the AI repaints them as the ghost on the same grid, so the head, the body, the view from a little above and the
height are the cast's own.
  python -I tools/make_ghosts.py anchors      -> ../mafia2-art/next/ghosts2/_anchor-<ghost>.png
  python -I tools/make_ghosts.py              -> assets/next/ghosts.png (a row each: front, right, back, left; 40 px cells, feet on the cell's bottom, centred) + a check sheet"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ART = '../mafia2-art/next/ghosts2/'
GHOSTS = [('lily', 'ponytail'), ('driver', 'detective'), ('oldwoman', 'pinkbob'), ('fisherman', 'raincoat'), ('schoolboy', 'redcap'),
          ('bride', 'brownhair'), ('miner', 'mechanic'), ('nurse', 'doctor'), ('baker', 'curly'), ('farmer', 'farmer')]
VIEWS = ['front', 'right', 'back', 'left']; K = 12; CELL = 40
if 'anchors' in sys.argv:
    for g, c in GHOSTS:
        ims = [Image.open(f'assets/final/{c}/{v}.png').convert('RGBA') for v in VIEWS]
        W, H = 1920, 1080; a = Image.new('RGBA', (W, H), (0, 255, 0, 255))
        for i, im in enumerate(ims):
            b = im.resize((im.width * K, im.height * K), Image.NEAREST); a.alpha_composite(b, (int(W * (i + .5) / 4 - b.width / 2) // K * K, (H - 300 - b.height) // K * K))
        a.convert('RGB').save(ART + f'_anchor-{g}.png')
    print('anchors', len(GHOSTS)); sys.exit()
import make_pirate as mp
mp.ART = ART; os.makedirs(ART + 'src3', exist_ok=True)
import numpy as np
def sit(im, v):
    """His note, 9 Dec: "make the people in a sitting pose since they're on the seats". The legs are the narrow rows under the body: all of them go but the two foot
    rows (the thighs point at you, so you see none of them), and from the side the feet go two pixels forward (the knee). A dress loses two rows of its hem."""
    a = np.asarray(im).copy(); H, W = a.shape[:2]; op = a[..., 3] > 0; ws = [(np.nonzero(r)[0].max() - np.nonzero(r)[0].min() + 1) if r.any() else 0 for r in op]
    runs = [int((np.diff(np.concatenate([[0], r.astype(int), [0]])) == 1).sum()) for r in op]; B = max(ws[H - 12:]); n = 0
    while n < 7 and (ws[H - 1 - n] < B - 2 or runs[H - 1 - n] > 1): n += 1
    if n < 3: return Image.fromarray(np.concatenate([a[:H - 4], a[H - 2:]])), n, 2     # a dress: shorter by two
    keep = 2; cut = n - keep; feet = a[H - keep:].copy(); top = a[:H - n]
    if v in ('right', 'left'):
        d = 2 if v == 'right' else -2; f2 = np.zeros_like(feet)
        if d > 0: f2[:, d:] = feet[:, :-d]
        else: f2[:, :d] = feet[:, -d:]
        feet = f2
    return Image.fromarray(np.concatenate([top, feet])), n, cut
sheet = Image.new('RGBA', (CELL * 8, CELL * len(GHOSTS))); done = []
for j, (g, c) in enumerate(GHOSTS):
    src = [a.split('=')[1] for a in sys.argv if a.startswith(g + '=')]; src = src[0] if src else g + '.png'
    if not os.path.exists(ART + 'src3/' + src): print('missing', g); continue
    P = mp.read_people3(src, [g + '/' + v for v in VIEWS], 7, 10)   # the AI's picture is 1344 wide: 8.4 screen px a game px
    for i, v in enumerate(VIEWS):
        im = P[g + '/' + v][0]; assert im.width <= CELL and im.height <= CELL, (g, v, im.size)
        sheet.alpha_composite(im, (i * CELL + (CELL - im.width) // 2, j * CELL + CELL - im.height))
        st, n, cut = sit(im, v); sheet.alpha_composite(st, ((4 + i) * CELL + (CELL - st.width) // 2, j * CELL + CELL - st.height)); print('  sit', g, v, 'legs', n, 'cut', cut)
    done.append((g, c, [P[g + '/' + v][0] for v in VIEWS] + [sit(P[g + '/' + v][0], v)[0] for v in VIEWS]))
sheet.save('assets/next/ghosts.png')
chk = Image.new('RGBA', (9 * 40 + 8, max(1, len(done)) * 42 + 4), (60, 70, 110, 255))
for j, (g, c, ims) in enumerate(done):
    cast = Image.open(f'assets/final/{c}/front.png').convert('RGBA'); chk.alpha_composite(cast, (4 + (36 - cast.width) // 2, j * 42 + 42 - cast.height))
    for i, im in enumerate(ims): chk.alpha_composite(im, (44 + i * 40 + (36 - im.width) // 2, j * 42 + 42 - im.height))
chk.resize((chk.width * 4, chk.height * 4), Image.NEAREST).save('../mafia2-art/next/_ghosts2.png'); print('ghosts', len(done))
