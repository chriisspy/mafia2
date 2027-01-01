"""SANTA CHRISPY's prize for the winner of December (29 Dec 2026, Chris: "make a Santa skin for the winner of the December leaderboard. make him look really cool"). id 'santa', rarity secret:
functions/board.js gives wallet.own.santa with December's monthly prize, nothing else does.
Source: mafia2-art/npcs/detail/n-santa-b.png, Nano Banana 3 over the same person the Parkville agent was painted over; feet like Chris's own characters (tools/people_feet.py).
Every pose the other 2D outfits have (make_postman_skin.py's own way). Then tools/pack_poses.py.     python -I tools/make_santa_skin.py"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); os.chdir(GAME); sys.path.insert(0, HERE); sys.argv = sys.argv[:1]
import make_postman_skin as ps, people_feet as pf
mp = ps.mp; OUT = 'assets/final/santa/'; ART = os.path.join(GAME, '..', 'mafia2-art', 'npcs', 'detail')
raw = os.path.join(ART, 'n-santa-b.png'); small = os.path.join(ART, '_n-santa-4k.png'); Image.open(raw).convert('RGB').resize((4096, 1024), Image.BOX).save(small)
# one palette: reds that go to wine, snow with blue shadows, gold, leather, skin
hexs = '7a0f2e 5a0c2c 3a0a2a a81a30 c4283a d8434c ee6a5e f4f7fa d9e0ec b9c2d6 8d99b8 6472a0 ffe98a f9c74a df9a2c a8621f 23222c 33333f 4b4b58 2e2a4a fbb47e f29a62 dc7f55 b05f48 7e4540'.split()
ps.SHEET = small; ps.PAL = [ps.NAVY] + [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in hexs]
names = ('front', 'back', 'left', 'right'); V = {n: ps.close_outline(ps.drop_spurs(s), n) for n, (s, c) in zip(names, ps.read_views())}
# his beard is as white as the paper: facing right the paper ate it. The left view turned round, with the hat of the right one (its star is on that side only)
M = V['left'][:, ::-1].copy(); r = V['right']; H = 14; best = min(range(-3, 4), key=lambda d: np.abs((M[:H, 4:-4, 3] > 0).astype(int) - (r[:H, 4 + d:r.shape[1] - 4 + d][:, :M.shape[1] - 8, 3] > 0)).sum() if 4 + d + M.shape[1] - 8 <= r.shape[1] else 9e9); print('hat', best, M.shape, r.shape)
# 1 Jan 2027, Chris: "can we remove the sun thing on the back of his jacket? and the star on his hat?": the right view stays without it, the front and the back are painted over here
V['right'] = M
RGB = lambda h: [int(h[i:i + 2], 16) for i in (0, 2, 4)] + [255]
for (x, y), h in {(10, 5): 'a81a30', (10, 6): '7a0f2e', (8, 7): '7a0f2e', (9, 7): '7a0f2e', (10, 7): 'b9c2d6', (11, 7): 'f4f7fa', (12, 7): 'f4f7fa', (9, 8): 'f4f7fa', (10, 8): 'f4f7fa', (11, 8): 'f4f7fa', (9, 9): 'f4f7fa', (11, 9): 'f4f7fa'}.items():
    assert tuple(V['front'][y, x, :3]) in {tuple(RGB(c)[:3]) for c in ('ffe98a', 'f9c74a', 'df9a2c', 'a8621f', 'dc7f55')}, (x, y, V['front'][y, x]); V['front'][y, x] = RGB(h)
b = V['back']
for y in range(22, 31):
    for x in range(6, 17):
        if tuple(b[y, x, :3]) in {tuple(RGB(c)[:3]) for c in ('ffe98a', 'f9c74a', 'df9a2c', 'a8621f', 'dc7f55')}: b[y, x] = RGB('a81a30')
os.makedirs(OUT + 'poses', exist_ok=True); W = {}
for v in names:
    for k, a in enumerate(pf.steps(V[v], v, None, None)): W[f'walk_{v}_{k}'] = a
    V[v] = pf.refeet(V[v], v, None, None); Image.fromarray(np.ascontiguousarray(V[v])).save(OUT + v + '.png'); print(v, V[v].shape[1], 'x', V[v].shape[0])
F, B, L, R = (V[n] for n in names); navy = np.array(ps.NAVY, np.uint8); fm = mp.feet_mid; out = {}
out['sit_front'] = (ps.sit_straight(F), None); out['sit_back'] = (ps.sit_straight(B), None)
sr = mp.sit_side(R, mp.leg_rows(R), navy); sl = mp.sit_side(L[:, ::-1].copy(), mp.leg_rows(L), navy)[:, ::-1].copy(); out['sit_right'] = (sr, fm(R)); out['sit_left'] = (sl, sl.shape[1] - fm(L[:, ::-1])); out['dead'] = (np.rot90(F, 1).copy(), None)
for side, Sd, flip in (('right', R, False), ('left', L, True)):
    S = Sd[:, ::-1].copy() if flip else Sd; f = fm(S)
    for k in range(4):
        for kind, fn in (('water', lambda s, k: mp.water(s, navy, k)), ('logs', lambda s, k: ps.logs_postman(s, navy, k))):
            a, ox = fn(S, k); ax = ox + f; out[f'{kind}_{side}_{k}'] = (a[:, ::-1].copy(), a.shape[1] - ax) if flip else (a, ax)
    b = ps.bent(S); out[f'bend_{side}'] = (b[:, ::-1].copy(), b.shape[1] - f) if flip else (b, f)
for k, a in W.items(): out[k] = (a, a.shape[1] / 2)
meta = {}
for k, (a, ax) in out.items(): a = np.ascontiguousarray(a); Image.fromarray(a).save(OUT + 'poses/' + k + '.png'); meta[k] = {'w': int(a.shape[1]), 'h': int(a.shape[0]), 'ax': round(float(ax if ax is not None else a.shape[1] / 2), 1)}
json.dump(meta, open(OUT + 'poses/poses.json', 'w'), indent=1); print('poses', len(meta))
G = lambda n: (np.asarray(Image.open(f'assets/final/{n}/front.png').convert('RGBA')),) * 2
row = lambda ks: [(out[k][0], meta[k]['ax']) for k in ks]
ps.sheet([[(V[v], V[v].shape[1] / 2) for v in names] + [(np.asarray(Image.open(f'assets/final/{n}/front.png').convert('RGBA')), 12) for n in ('golf', 'bape', 'postman')]] + [row([f'walk_{v}_{i}' for i in range(8)]) for v in ('front', 'right', 'back')] + [row(['sit_front', 'sit_back', 'sit_right', 'sit_left', 'dead', 'bend_right', 'water_right_1', 'logs_right_3'])], os.path.join(ART, '_santa-check.png'), k=5)
