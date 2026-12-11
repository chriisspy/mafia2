"""THE TOWN'S PEOPLE (11 Dec 2026, npcs.js): six new characters who walk about the town.
His word: "use nano banana 3 for the look of the skins". Made the way the Postman outfit was (tools/make_postman_skin.py): an anchor = a real cast
member's four views (front, back, left, right) on white at 24 px a game pixel; Nano Banana 3 repaints them as the new person on the same grid
(../mafia2-art/npcs/raw/<id>.png, 8192 x 2048). Here each view is read back on the sheet's own pixel grid, snapped to one flat palette per person
(the darkest = the cast's navy), and the walk frames are drawn from the views (the body never moves, only the feet step).
  python -I tools/make_npcs.py anchors   -> ../mafia2-art/npcs/_anchor-<id>.png
  python -I tools/make_npcs.py           -> assets/npc/<id>.png (one sheet each) + assets/npc/npcs.json + ../mafia2-art/npcs/_check.png"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); os.chdir(GAME); sys.path.insert(0, HERE)
ART = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'npcs'))
NPCS = [('mabel', 'pinkbob'), ('gus', 'mechanic'), ('wren', 'redcap'), ('otis', 'detective'), ('nell', 'ponytail'), ('barnaby', 'mechanic'),
        ('pia', 'ponytail'), ('bram', 'mechanic'), ('odette', 'pinkbob'), ('hank', 'mechanic'), ('saffi', 'detective'), ('vesper', 'ponytail'), ('jory', 'redcap'), ('edna', 'pinkbob'), ('dale', 'mechanic'), ('ruth', 'ponytail'), ('toby', 'redcap'),
        ('barkeep', 'mechanic'), ('walt', 'mechanic'), ('silas', 'detective'), ('finn', 'redcap'), ('cole', 'detective')]   # (11 Dec) the Tavern's own: the bartender and four regulars (his call: an old man and a pirate, not the miner woman) (tavernfolk.js)
NPCS = [n for n in NPCS if os.path.exists(os.path.join(ART, 'raw', n[0] + '.png')) or 'anchors' in sys.argv]   # (Barnaby was on the Fisherman: he kept the red sunglasses. His catch: "why did you give the seaman glasses?")
VIEWS = ('front', 'back', 'left', 'right')
DETAIL = ('mabel', 'wren', 'otis', 'nell', 'barnaby', 'barkeep', 'walt', 'silas', 'finn', 'cole')   # painted with the richer shading: more colours kept
if 'anchors' in sys.argv:
    K = 24; W, H = 4096, 1024
    for g, c in NPCS:
        a = Image.new('RGBA', (W, H), (255, 255, 255, 255))
        for i, v in enumerate(VIEWS):
            im = Image.open(f'assets/final/{c}/{v}.png').convert('RGBA'); b = im.resize((im.width * K, im.height * K), Image.NEAREST)
            a.alpha_composite(b, (int(W * (i + .5) / 4 - b.width / 2) // K * K, (H - 72 - b.height) // K * K))
        a.convert('RGB').save(os.path.join(ART, f'_anchor-{g}.png'))
    sys.exit()
argv = sys.argv[1:]; sys.argv = sys.argv[:1]
import make_postman_skin as ps
NAVY = ps.NAVY

def palette(path, n=22):
    """one flat palette for a person: k-means over the figure's pixels; anything very dark is the cast's navy"""
    a = np.asarray(Image.open(path).convert('RGB')).reshape(-1, 3).astype(float)
    a = a[~((a.min(1) > 232) & (a.max(1) - a.min(1) < 24))]; a = a[::max(1, len(a) // 60000)]
    a = a[a.sum(1) > 150]                                            # the outline is given, not learnt
    rng = np.random.default_rng(7); c = a[rng.choice(len(a), n, replace=False)]
    for _ in range(25):
        lab = ((a[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for k in range(n):
            if (lab == k).any(): c[k] = a[lab == k].mean(0)
    return [NAVY] + [tuple(int(round(v)) for v in k) for k in c]

def walk_straight(a, k):
    try: return ps.walk_straight(a, k)
    except AssertionError: return a.copy()                           # a long dress, no two feet to lift: she glides (the game bumps her a pixel a step)
def walk_side(a, k):
    try: return ps.walk_side(a, k)
    except Exception: return a.copy()

def shade_hair(a, back, MID=(176, 180, 197), DK=(141, 146, 168)):
    # light grey hair -> three tones like the cast's: a shadow under the hat brim, a darker lower edge, and a few strands
    a = a.copy(); h, w = a.shape[:2]; rgb = a[..., :3].astype(int); al = a[..., 3] > 0
    hair = al & (rgb.min(2) > 185) & ((rgb.max(2) - rgb.min(2)) < 30); hair[int(h * .62):] = False
    ys, xs = np.nonzero(hair)
    if not len(ys): return a
    top = {x: ys[xs == x].min() for x in set(xs)}; bot = {x: ys[xs == x].max() for x in set(xs)}
    for y, x in zip(ys, xs):
        d = y - top[x]; n = bot[x] - top[x] + 1; c = None
        if d == 0 and y > 0 and al[y - 1, x]: c = DK                  # right under the hat
        elif y == bot[x] and n > 2: c = DK if (back and x % 3 == 1) else MID
        elif d == 1 and n > 3: c = MID
        elif back and x % 3 == 1 and d >= n // 2: c = MID             # strands down the back of the head
        elif not back and n > 3 and x % 2 == 0 and d >= n - 2: c = MID
        if c: a[y, x, :3] = c
    return a

os.makedirs('assets/npc', exist_ok=True); META = {}; rows = []
for g, c in NPCS:
    raw = os.path.join(ART, 'raw', g + '.png'); small = os.path.join(ART, 'raw', '_' + g + '-4k.png')
    Image.open(raw).convert('RGB').resize((4096, 1024), Image.BOX).save(small)
    ps.SHEET = small; ps.PAL = palette(small, 40 if g in DETAIL else 22) + ([(246, 247, 251)] if g in DETAIL else [])   # (11 Dec) the detailed repaints carry more tones: 22 colours turned white beards blue and cheeks red
    V = {}
    for nm, (s, cell) in zip(VIEWS, ps.read_views()):
        V[nm] = ps.close_outline(ps.drop_spurs(s), g + ' ' + nm); print(g, nm, V[nm].shape[1], 'x', V[nm].shape[0], 'cell', cell)
    if g == 'mabel':                                                 # his note (11 Dec): "remove the mouth from the old lady" (the detailed repaint gave her one)
        f = V['front']; skin = (254, 210, 170); m = (np.abs(f[..., :3].astype(int) - (204, 127, 111)).sum(2) < 30) & (f[..., 3] > 0); m[:16] = False; m[24:] = False; print('mabel mouth pixels', int(m.sum())); f[m, :3] = skin
    if g == 'otis':                                                  # his note (11 Dec): "add more shading in the mayors hair". The painting came back one flat grey.
        for nm in VIEWS: V[nm] = shade_hair(V[nm], nm == 'back')
    out = {v: (V[v], V[v].shape[1] / 2) for v in VIEWS}
    for v in ('front', 'back'):
        for k in range(8): out[f'walk_{v}_{k}'] = (walk_straight(V[v], k), V[v].shape[1] / 2)
    for side, flip in (('right', False), ('left', True)):
        S = V[side][:, ::-1].copy() if flip else V[side]
        for k in range(8):
            a = walk_side(S, k); out[f'walk_{side}_{k}'] = ((a[:, ::-1].copy() if flip else a), S.shape[1] / 2)
    # (11 Dec, his ask: "sitting on a bench", "actively doing stuff") sitting, seen from the front; bending down, both ways
    out['sit_front'] = (ps.sit_straight(V['front']), V['front'].shape[1] / 2)
    for v in ('back', 'left', 'right'): out['sit_' + v] = (ps.sit_straight(V[v]), V[v].shape[1] / 2)   # (11 Dec) on the Tavern's stools they face every way (tavernfolk.js)
    for side, flip in (('right', False), ('left', True)):
        S = V[side][:, ::-1].copy() if flip else V[side]; b = ps.bent(S); f = S.shape[1] / 2
        out[f'bend_{side}'] = (b[:, ::-1].copy(), b.shape[1] - f) if flip else (b, f)
    cw = max(a.shape[1] for a, _ in out.values()) + 1; ch = max(a.shape[0] for a, _ in out.values()) + 1
    keys = list(out); sheet = Image.new('RGBA', (cw * 9, ch * 5)); m = {}
    for i, k in enumerate(keys):
        a, ax = out[k]; x, y = (i % 9) * cw, (i // 9) * ch; sheet.alpha_composite(Image.fromarray(np.ascontiguousarray(a)), (x, y))
        m[k] = [x, y, int(a.shape[1]), int(a.shape[0]), round(float(ax), 1)]
    sheet.save(f'assets/npc/{g}.png'); META[g] = m
    rows.append([out[v] for v in VIEWS] + [out['sit_front'], out['bend_right'], out['bend_left']] + [out[f'walk_front_{k}'] for k in (1, 2)] + [out[f'walk_right_{k}'] for k in (1, 2, 6)])
    ld = lambda p: np.asarray(Image.open(p).convert('RGBA'))
    rows.append([(ld(f'assets/final/{c}/{v}.png'), ld(f'assets/final/{c}/{v}.png').shape[1] / 2) for v in VIEWS])
json.dump(META, open('assets/npc/npcs.json', 'w'), separators=(',', ':'))
ps.sheet(rows, os.path.join(ART, '_check.png'), k=5, cw=40, ch=44)
print('done', list(META))
