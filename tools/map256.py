# The painted ground of every 3D place (island/*-map.png), saved with 256 colours of its own: half the file, the same picture.
# (23 Dec 2026: a first visit on phone internet took 36 seconds. town-map.png alone was 1.5 MB.)
# The makers in mafia2-art/town3d save them in full colour; tools/asset_versions.py runs this before every push, so nobody has to remember it.
# A map that would lose a colour you could see is left as it is.
import glob, io, os, sys
import numpy as np
from PIL import Image

def pal256(f, k=256, rounds=14):
    im = Image.open(f)
    if im.mode == 'P': return None
    a = np.asarray(im.convert('RGB')); v = a.reshape(-1, 3); code = v[:, 0].astype(np.int64) << 16 | v[:, 1].astype(np.int64) << 8 | v[:, 2]
    u, inv, n = np.unique(code, return_inverse=True, return_counts=True); inv = inv.reshape(-1)
    U = np.stack([u >> 16, u >> 8 & 255, u & 255], 1).astype(np.float64); w = n.astype(np.float64) ** .6   # (a rare colour, a flower or a lamp, still counts for something)
    if len(U) <= k: C = U.copy()
    else:
        # the colours that are used most, then the ones furthest from what we have, then moved to the middle of who wears them
        C = [U[np.argmax(w)]]; d = ((U - C[0]) ** 2).sum(1)
        while len(C) < k: i = int(np.argmax(d * w ** .5)); C.append(U[i]); d = np.minimum(d, ((U - U[i]) ** 2).sum(1))
        C = np.array(C)
        for _ in range(rounds):
            j = np.argmin(((U[:, None] - C[None]) ** 2).sum(2), 1); W = np.bincount(j, w, k)
            for c in range(3): C[:, c] = np.where(W > 0, np.bincount(j, w * U[:, c], k) / np.maximum(W, 1e-9), C[:, c])
    C = np.clip(np.rint(C), 0, 255); j = np.argmin(((U[:, None] - C[None]) ** 2).sum(2), 1); e = np.abs(C[j] - U).max(1)
    q = Image.fromarray(j[inv].astype(np.uint8).reshape(a.shape[:2]), 'P'); q.putpalette(C.astype(np.uint8).tobytes()); b = io.BytesIO(); q.save(b, 'PNG', optimize=True)
    return b.getvalue(), float((e * n).sum() / n.sum()), float(e.max())

def main(root, quiet=False):
    for f in sorted(glob.glob(os.path.join(root, 'island', '*-map.png'))):
        s = os.path.getsize(f)
        if s < 50000: continue
        r = pal256(f)
        if not r: continue
        ok = len(r[0]) < s * .8 and r[1] < 1 and r[2] < 40
        if ok: open(f, 'wb').write(r[0])
        if not quiet or ok: print('map256', os.path.basename(f), s // 1024, '->', len(r[0]) // 1024, 'KB  off by', round(r[1], 2), 'at most', int(r[2]), '' if ok else 'LEFT AS IT IS')

if __name__ == '__main__': main(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
