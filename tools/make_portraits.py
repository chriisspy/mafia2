# The big talk portraits: joins the finished 40x40 cells into two small palette sheets and writes their order into portraits.js.
#   python -I tools/make_portraits.py          (run it from the mafia2 folder)
# Cells: ../mafia2-art/ui2/faces/cells/KEY.png, KEY-blink.png, KEY-talk.png   (an outfit's KEY is me-<skin id>)
# Sheets: assets/ui/portraits.png (every speaker of talkface.js) and assets/ui/portraits-me.png (every outfit).
#   Each sheet is COLS cells wide and holds three blocks one under the other: all the stills, then all the blinks, then all the talking frames.
#   Cell i of block f sits at x = i % COLS * 40, y = (f * rows + i // COLS) * 40.
# Moods: ../mafia2-art/ui2/faces/moods/KEY-sad0.png, KEY-sad1.png and the same for cry, happy, shock, angry (drawn by faces/work/mood.py from the still)
#   -> assets/ui/portraits-mood.png and assets/ui/portraits-me-mood.png: the same order and width, only the dots that differ from the still (portraits.js lays them over it, so nothing but the face can change), ten blocks: sad 0, sad 1, cry 0 ... angry 1. A face without them stays empty there and goes on the 'no mood' list.
# A new person: put the three cells in the folder, add the key to P in talkface.js, run this. A new outfit: just the three cells.
import glob, os, re, shutil
from collections import Counter
from PIL import Image
S, COLS, SRC, MSRC = 40, 12, '../mafia2-art/ui2/faces/cells/', '../mafia2-art/ui2/faces/moods/'
MOODS = 'sad cry happy shock angry'.split()
js = open('talkface.js', encoding='utf-8').read(); body = js[js.index('P = {'):js.index('KEYS')]
keys = [k for k in re.findall(r"(\w+): ?'#[0-9a-f]{6}'", body) if k != 'me']
me = sorted(os.path.basename(f)[3:-4] for f in glob.glob(SRC + 'me-*.png') if not re.search(r'-(blink|talk)\.png$', f))
missing = [k for k in keys if not os.path.exists(SRC + k + '.png')]
if missing: print('NO PORTRAIT YET (has() says false, the old face stays):', missing)
keys = [k for k in keys if k not in missing]
def lab(c):
    r, g, b = [(v / 255 / 12.92 if v <= 10 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c]
    f = [(t ** (1 / 3) if t > .008856 else 7.787 * t + 16 / 116) for t in ((.4124 * r + .3576 * g + .1805 * b) / .9505, .2126 * r + .7152 * g + .0722 * b, (.0193 * r + .1192 * g + .9505 * b) / 1.089)]
    return 116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])
SAME = {}   # what the plain sheet made of each colour: the moods start from the very same
def palette(im):   # to 255 colours and one clear one: near-equal shades of different people are shared, nothing is dithered
    px = list(im.convert('RGBA').tobytes()); px = list(zip(*[iter(px)] * 4)); C = Counter(p[:3] for p in px if p[3]); L = {c: lab(c) for c in C}; lo, hi = 0, 12
    d2 = lambda a, b: sum((x - y) ** 2 for x, y in zip(L[a], L[b]))
    def pick(t):
        keep, to = [], {}
        for c, _ in C.most_common():
            n = min(keep, key=lambda k: d2(k, c), default=None)
            if n is not None and d2(n, c) < t * t: to[c] = n
            else: keep.append(c); to[c] = c
        return keep, to
    best = pick(hi) if len(C) > 255 else pick(0)
    if len(C) > 255:
        for _ in range(9):
            t = (lo + hi) / 2; r = pick(t)
            if len(r[0]) <= 255: hi, best = t, r
            else: lo = t
    keep, to = best
    if len(C) > 255:   # then settle the shared shades in the middle of the colours that use them
        for _ in range(8):
            G = {}
            for c in C: G.setdefault(min(keep, key=lambda k: d2(k, c)), []).append(c)
            keep = []
            for g in G.values():
                w = [C[c] ** .5 for c in g]; m = tuple(round(sum(c[i] * q for c, q in zip(g, w)) / sum(w)) for i in range(3)); L[m] = lab(m)
                if m not in keep: keep.append(m)
    to = {c: min(keep, key=lambda k: d2(k, c)) for c in C}; at = {c: i + 1 for i, c in enumerate(keep)}
    out = Image.new('P', im.size); out.putdata([at[to[p[:3]]] if p[3] else 0 for p in px])
    out.putpalette([0, 0, 0] + [v for c in keep for v in c]); SAME.update(to); return out, len(C), len(keep), max(d2(c, to[c]) for c in C) ** .5, sum(d2(c, to[c]) ** .5 * n for c, n in C.items()) / sum(C.values())
def sheet(names, path):
    rows = (len(names) + COLS - 1) // COLS; im = Image.new('RGBA', (COLS * S, rows * 3 * S))
    for f, end in enumerate(('', '-blink', '-talk')):
        for i, n in enumerate(names):
            c = Image.open(f'{SRC}{n}{end}.png').convert('RGBA'); assert c.size == (S, S), (n, c.size)
            im.paste(c, (i % COLS * S, (f * rows + i // COLS) * S))
    out, a, b, worst, mean = palette(im); out.save(path, optimize=True, transparency=0); used = dict(SAME); SAME.clear(); print(path, len(names), 'faces', out.size, f'{a} -> {b} colours, largest shift {worst:.1f}, usual {mean:.1f}', os.path.getsize(path), 'bytes'); return used
def moods(names, path, used):
    rows = (len(names) + COLS - 1) // COLS; im = Image.new('RGBA', (COLS * S, rows * 10 * S)); none = []
    for i, n in enumerate(names):
        cells = [f'{MSRC}{n}-{m}{f}.png' for m in MOODS for f in (0, 1)]
        if not all(os.path.exists(c) for c in cells): none.append(n); continue
        for b, c in enumerate(cells):
            c = Image.open(c).convert('RGBA'); assert c.size == (S, S), (n, c.size); still = Image.open(f'{SRC}{n}.png').convert('RGBA'); d = Image.new('RGBA', (S, S)); assert c.getchannel('A').tobytes() == still.getchannel('A').tobytes(), (n, 'the outline moved')
            for y in range(S):
                for x in range(S):
                    q = c.getpixel((x, y))
                    if q != still.getpixel((x, y)): d.putpixel((x, y), (*used.get(q[:3], q[:3]), 255))
            im.paste(d, (i % COLS * S, (b * rows + i // COLS) * S))
    out, a, b, worst, mean = palette(im); out.save(path, optimize=True, transparency=0)
    print(path, len(names) - len(none), 'faces', out.size, f'{a} -> {b} colours, largest shift {worst:.1f}, usual {mean:.1f}', os.path.getsize(path), 'bytes; no moods:', none); return none
one = sheet(keys, 'assets/ui/portraits.png'); two = sheet(['me-' + k for k in me], 'assets/ui/portraits-me.png')
none = moods(keys, 'assets/ui/portraits-mood.png', one) + moods(['me-' + k for k in me], 'assets/ui/portraits-me-mood.png', two)
p = open('portraits.js', encoding='utf-8').read()
p = re.sub(r"(/\* order \*/)'[^']*'", lambda m: m[1] + "'" + ' '.join(keys) + "'", p); p = re.sub(r"(/\* outfits \*/)'[^']*'", lambda m: m[1] + "'" + ' '.join(me) + "'", p); p = re.sub(r"(/\* no mood \*/)'[^']*'", lambda m: m[1] + "'" + ' '.join(none) + "'", p)
open('portraits.js', 'w', encoding='utf-8', newline='\n').write(p); shutil.copyfile('portraits.js', 'island/portraits.js')
