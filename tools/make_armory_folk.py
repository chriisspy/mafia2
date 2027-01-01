"""THE ARMORY'S PEOPLE (31 Dec 2026, armoryfolk.js): Willa Ashby the bowyer and Aldous Finch the armorer. Made the way the camp's people were (tools/make_camp_people.py):
Nano Banana 3 repaints a character's four views as the new person on the same pixel grid (../mafia2-art/armory/people/raw/<id>.png, 8192 x 2048); every view is read back
on that grid, one palette a person, the cast's own feet (people_feet.py).
  python -I tools/make_armory_folk.py look    -> ../mafia2-art/armory/people/_look.png
  python -I tools/make_armory_folk.py anchor  -> ../mafia2-art/armory/people/_work-<id>.png (what the working pictures are painted from)
  python -I tools/make_armory_folk.py         -> assets/npc/armory-<id>.png + assets/npc/armory.json"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(HERE); os.chdir(GAME); sys.path.insert(0, HERE)
ART = os.path.normpath(os.path.join(GAME, '..', 'mafia2-art', 'armory', 'people')); argv = sys.argv[1:]; sys.argv = sys.argv[:1]
import make_postman_skin as ps
import people_feet as pf
NAVY = ps.NAVY; VIEWS = ('front', 'back', 'left', 'right'); IDS = ('willa', 'aldous'); PICK = {'willa': 'a', 'aldous': 'a'}

def palette(path, n=44):
    a = np.asarray(Image.open(path).convert('RGB')).reshape(-1, 3); a = a[~ps.is_white(a)].astype(float); a = a[::max(1, len(a) // 60000)]; a = a[a.sum(1) > 110]
    rng = np.random.default_rng(7); c = a[rng.choice(len(a), n, replace=False)]
    for _ in range(25):
        lab = ((a[:, None] - c[None]) ** 2).sum(2).argmin(1)
        for k in range(n):
            if (lab == k).any(): c[k] = a[lab == k].mean(0)
    return [NAVY] + [tuple(int(round(v)) for v in k) for k in c]
def read(g, k):
    small = os.path.join(ART, 'raw', '_' + g + '-4k.png'); Image.open(os.path.join(ART, 'raw', f'{g}-{k}.png')).convert('RGB').resize((4096, 1024), Image.BOX).save(small)
    ps.SHEET = small; ps.PAL = palette(small); V = {}
    for nm, (s, cell) in zip(VIEWS, ps.read_views()): V[nm] = ps.close_outline(ps.drop_spurs(s), g + ' ' + nm); print(g, nm, V[nm].shape[1], 'x', V[nm].shape[0], 'cell', cell)
    return V
def warm(a):
    """the repaint's mauve edge on her face and hand -> the skin's own shade"""
    a = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); m = (a[..., 3] > 0) & (r > 84) & (r < 190) & (b > g + 6) & (r - b < 70); a[m, :3] = (214, 138, 112); return a
def people():
    P = {}
    for g in IDS:
        V = read(g, PICK[g]); P[g] = {v: pf.refeet(warm(V[v]) if g == 'willa' else V[v], v) for v in VIEWS}; P[g]['_steps'] = {v: pf.steps(warm(V[v]) if g == 'willa' else V[v], v) for v in VIEWS}
    return P
if __name__ == '__main__':
    if 'look' in argv:
        rows = []
        for g in IDS:
            for k in 'ab':
                P = read(g, k); rows.append([(P[v], P[v].shape[1] / 2) for v in VIEWS] + [(pf.refeet(P[v], v), P[v].shape[1] / 2) for v in VIEWS])
        ps.sheet(rows, os.path.join(ART, '_look.png'), k=7, cw=30, ch=38); sys.exit()
    P = people()
    if 'anchor' in argv:
        for g in IDS:
            a = np.full((1024, 4096, 3), 255, np.uint8); v = P[g]['right']; h, w = v.shape[:2]
            for i in range(4):
                for y in range(h):
                    for x in range(w):
                        if v[y, x, 3]: X = i * 1024 + (32 - w // 2 + x) * 16; Y = (56 - h + y) * 16; a[Y:Y + 16, X:X + 16] = v[y, x, :3]
            Image.fromarray(a).save(os.path.join(ART, f'_work-{g}.png'))
        ps.sheet([[(P[g][v], P[g][v].shape[1] / 2) for v in VIEWS] + [(P[g]['_steps'][v][k], P[g][v].shape[1] / 2) for v in ('front', 'right') for k in (0, 1, 2, 3)] for g in IDS], os.path.join(ART, '_look2.png'), k=5, cw=30, ch=38); sys.exit()
    # ---------- at work: four painted frames a job (raw/<job>-<a|b>.png), read on their own grid, the head and the feet are the skin's own ----------
    K = 16
    JOBS = {'willa': {'shave': 'a', 'bow': 'a', 'sight': 'b'}, 'aldous': {'polish': 'b', 'rivet': 'a', 'shield': 'a'}}
    EXTRA = [(250, 226, 180), (240, 206, 150), (96, 54, 30), (142, 86, 46), (184, 124, 70), (90, 96, 112), (136, 144, 162), (188, 196, 210), (236, 240, 246), (186, 40, 52), (232, 66, 66), (250, 244, 214), (60, 100, 52)]
    def frames(g, job, k):
        raw = np.asarray(Image.open(os.path.join(ART, 'raw', f'{job}-{k}.png')).convert('RGB').resize((4096, 1024), Image.BOX)); ref = P[g]['right']; h, w = ref.shape[:2]
        pal = np.array(sorted({tuple(int(v) for v in c[:3]) for v_ in VIEWS for c in P[g][v_].reshape(-1, 4) if c[3]} | set(EXTRA)), float); out = []
        for i in range(4):
            cell = raw[:, i * 1024:(i + 1) * 1024].astype(float); best = None
            for oy in range(0, K, 2):
                for ox in range(0, K, 2):
                    v = cell[oy:oy + 1008, ox:ox + 1008].reshape(63, K, 63, K, 3).std(axis=(1, 3)).mean()
                    if best is None or v < best[0]: best = (v, oy, ox)
            _, oy, ox = best; b = cell[oy:oy + 1008, ox:ox + 1008].reshape(63, K, 63, K, 3)[:, 4:12, :, 4:12]; px = np.median(b.transpose(0, 2, 1, 3, 4).reshape(63, 63, 64, 3), axis=2)
            white = (px.min(2) > 238) & (px.max(2) - px.min(2) < 14); lab, _ = nd.label(white); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0); fg = ~np.isin(lab, list(edge))
            if job in ('bow', 'rivet'): fg &= ~white                                       # the white between the bow and its string is air
            a = np.zeros((63, 63, 4), np.uint8)
            for y, x in zip(*np.nonzero(fg)): a[y, x] = (*[int(v) for v in pal[((pal - px[y, x]) ** 2).sum(1).argmin()]], 255)
            for _ in range(4):                                                 # the painter's soft white edge: pale grey touching the outside is air, never the figure
                al = np.pad(a[..., 3] > 0, 1); out_ = ~(al[:-2, 1:-1] & al[2:, 1:-1] & al[1:-1, :-2] & al[1:-1, 2:]); c = a[..., :3].astype(int)
                a[(a[..., 3] > 0) & out_ & (c.min(2) > (84 if job in ('sight', 'bow') else 120)) & (c.max(2) - c.min(2) < 27)] = 0
            l2, n2 = nd.label(a[..., 3] > 0, structure=np.ones((3, 3)))
            for q in range(1, n2 + 1):
                m = l2 == q
                if m.sum() < 12 and (job != 'shave' or a[m][:, :3].astype(int).sum(1).mean() > 700): a[m] = 0        # crumbs go; the shavings stay
            T = ref[:14].astype(float); m = T[..., 3] > 0; at = None
            for y in range(63 - h + 1):
                for x in range(63 - w + 1):
                    W = a[y:y + 14, x:x + w].astype(float); d = (np.abs(W[..., :3] - T[..., :3]).sum(2) * m).sum() + 200 * (m & (W[..., 3] == 0)).sum()
                    if at is None or d < at[0]: at = (d, x, y)
            _, hx, hy = at; win = a[hy:hy + h, hx:hx + w]; R = ref[..., 3] > 0; near = np.abs(win[..., :3].astype(int) - ref[..., :3].astype(int)).sum(2) < 120
            top = np.zeros((h, w), bool); top[:19] = 1; take = top & R & (win[..., 3] > 0) & near; win[take] = ref[take]
            if job != 'bow': t9 = np.zeros((h, w), bool); t9[:9] = 1; win[t9 & R] = ref[t9 & R]
            if job == 'bow' and i == 1:                                         # the string ran through her eye
                e = np.zeros((h, w), bool); e[9:18, 4:w - 2] = 1; e &= (np.abs(ref[..., :3].astype(int) - np.array(NAVY)).sum(2) < 9) & R; e = nd.binary_dilation(e, structure=np.ones((3, 3))); win[e & R] = ref[e & R]
            if job == 'shield' and i == 0:                                      # the white caught between his chin and the shield
                wl, wn = nd.label((a[..., :3].min(2) > 225) & (a[..., 3] > 0))
                for q in range(1, wn + 1):
                    if np.nonzero(wl == q)[1].min() < hx + w + 2: a[wl == q] = 0
            if job == 'sight':                                                  # the shaft past her hand is one pixel thin: an arrow, not a pole
                xs = np.nonzero(a[..., 3].any(0))[0]; tip = xs.max(); c = a[:, hx + w + 4:tip - 5]; c[np.abs(c[..., :3].astype(int) - np.array(NAVY)).sum(2) < 90] = 0
            low = np.zeros((h, w), bool); low[h - 5:] = 1; win[low & R] = ref[low & R]
            if job not in ('bow', 'shield'): a[:hy] = 0
            ys, xs = np.nonzero(a[..., 3])                                    # the painted feet beside the skin's own go
            for y, x in zip(ys, xs):
                if y >= hy + h or y >= hy + h - 4 and hx <= x < hx + w and not ref[y - hy, x - hx, 3] and a[y, x, :3].astype(int).sum() < 330: a[y, x] = 0
            ys, xs = np.nonzero(a[..., 3]); x0, x1, y0 = xs.min(), xs.max() + 1, ys.min(); f = a[y0:hy + h, x0:x1].copy(); out.append((f, hx + w / 2 - x0)); print(g, job, i, f.shape[1], 'x', f.shape[0], 'fit', round(at[0]))
        return out
    # the painter's bow ran on under the floor and its string missed the lower tip: the lower limb is drawn again so that it ends above the ground, and the string runs tip, hand, tip
    LIMB = {0: {22: (26, 27), 23: (26, 27), 24: (26, 27), 25: (26, 27), 26: (26, 26), 27: (25, 26), 28: (25, 25), 29: (24, 25), 30: (23, 24)}, 1: {23: (27, 28), 24: (27, 28), 25: (27, 27), 26: (26, 27), 27: (26, 26), 28: (25, 26), 29: (24, 25), 30: (23, 24)}, 2: {22: (28, 29), 23: (28, 29), 24: (28, 28), 25: (27, 28), 26: (27, 27), 27: (26, 27), 28: (25, 26), 29: (24, 25), 30: (23, 24)}}
    LIMB[3] = LIMB[0]; CORD = {0: [((22, 3), (22, 17)), ((22, 23), (22, 30))], 1: [((22, 4), (15, 20)), ((15, 21), (22, 30))], 2: [((14, 12), (12, 16)), ((11, 21), (22, 30))], 3: [((22, 3), (22, 30))]}
    def restring(f, i):
        W1, W2, ST = (165, 102, 63), (142, 86, 46), (250, 226, 180); isst = lambda c: min(int(v) for v in c[:3]) > 160 and int(c[0]) > 215
        old = f.copy()
        if i in (1, 2):
            for y in range(21, 27):
                for x in range(11, 19):
                    if isst(f[y, x]) and not isst(f[y, x + 1]): f[y, x] = f[y, x + 1] if f[y, x + 1, 3] else 0
        for y in range(23, 32):                                              # away with the old limb and the old string below the arm
            for x in range(f.shape[1]):
                if x >= 19 or i in (1, 2) and x >= 15 and y >= 27 and isst(f[y, x]): f[y, x] = 0
        for y in (23, 24, 25):                                               # her own sleeve, hand and outline reach a little past it
            for x in range(19, 22 if i == 0 else 21):
                if old[y, x, 3] and not isst(old[y, x]): f[y, x] = old[y, x]
        L = LIMB[i]; put = set()
        for y, (a, b) in L.items():
            for x in range(a, b + 1): f[y, x] = (*(W2 if x == a and b > a else W1), 255); put.add((x, y))
        for (x, y) in list(put):
            for dx, dy in ((1, 0), (-1, 0), (0, 1)):
                q = (x + dx, y + dy)
                if q not in put and q[1] < 32 and q[0] < f.shape[1] and not f[q[1], q[0], 3]: f[q[1], q[0]] = (*NAVY, 255)
        for (x0, y0), (x1, y1) in CORD[i]:
            for y in range(y0, y1 + 1):
                x = round(x0 + (x1 - x0) * (y - y0) / max(1, y1 - y0))
                if (i == 1 and 12 <= y <= 15 or i == 2 and y in (22,)) and tuple(int(v) for v in f[y, x, :3]) == NAVY and y < 16: continue     # never through her eye
                f[y, x] = (*ST, 255)
    META = {}; look = []
    for g in IDS:
        C = {}
        for v in VIEWS:
            C[v] = (P[g][v], P[g][v].shape[1] / 2)
            for k in range(8): C[f'walk_{v}_{k}'] = (P[g]['_steps'][v][k], P[g][v].shape[1] / 2)
        for job, k in JOBS[g].items():
            for i, (f, ax) in enumerate(frames(g, job, k)):
                if job == 'bow': restring(f, i)
                C[f'{job}_right_{i}'] = (f, ax); C[f'{job}_left_{i}'] = (f[:, ::-1].copy(), f.shape[1] - ax)
        X = Y = H = 0; at = {}
        for n, (f, ax) in C.items():
            if X + f.shape[1] > 320: X = 0; Y += H + 1; H = 0
            at[n] = [X, Y, int(f.shape[1]), int(f.shape[0]), float(ax)]; X += f.shape[1] + 1; H = max(H, f.shape[0])
        S = np.zeros((Y + H, 320, 4), np.uint8)
        for n, (f, ax) in C.items(): x, y, w, h, _ = at[n]; S[y:y + h, x:x + w] = f
        Image.fromarray(S).save(f'assets/npc/armory-{g}.png'); META[g] = at; print(g, S.shape)
        look.append([C[v] for v in VIEWS] + [C[f'walk_{v}_{k}'] for v, k in (('front', 2), ('back', 2), ('left', 2), ('right', 2))])
        for job in JOBS[g]: look.append([C[f'{job}_right_{i}'] for i in range(4)] + [C[f'{job}_left_{i}'] for i in range(4)])
    json.dump(META, open('assets/npc/armory.json', 'w'), separators=(',', ':')); ps.sheet(look, os.path.join(ART, '_check.png'), k=6, cw=48, ch=44)
