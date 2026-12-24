"""THE WINDOW ART (23 Dec 2026, his ask: "make the UI look really, really good with our pixel art style"). Every pop-up's frame, its dark dithered inside and the shade on its title plate.
One art pixel = 3 css pixels, the same grid as his buttons; the files are 6 times bigger than the art so a border image stays sharp on every phone. uikit.js uses them.
RUN:  python -I tools/make_uikit.py   (from the game folder)  -> assets/ui/*.png"""
import os
from PIL import Image
S = 6
os.makedirs('assets/ui', exist_ok=True)
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
K = hx('#0f0b1e')
def save(im, n): im.resize((im.width * S, im.height * S), Image.NEAREST).save(f'assets/ui/{n}.png', optimize=True)
def frame(name, L, M, D, gem, gemd):
    L, M, D, gem, gemd = map(hx, (L, M, D, gem, gemd)); N = 21; im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); p = im.load()
    for y in range(N):
        for x in range(N):
            d = min(x, y, N - 1 - x, N - 1 - y)
            if d > 3: continue
            top, bot, left = y == d, y == N - 1 - d, x == d
            p[x, y] = K if d in (0, 3) else (L if top else D if bot else M) if d == 1 else (M if top or left else D)
    stud = ['..KKKK..', '.KLLLMK.', 'KLKKKKMK', 'KLKWGKDK', 'KLKGgKDK', 'KMKKKKDK', '.KMDDDK.', '..KKKK..']
    C = {'K': K, 'L': L, 'M': M, 'D': D, 'W': (255, 255, 255, 255), 'G': gem, 'g': gemd}
    for cx in (0, N - 8):
        for cy in (0, N - 8):
            for y, r in enumerate(stud):
                for x, ch in enumerate(r):
                    if ch != '.': p[cx + x, cy + y] = C[ch]
                    elif (x + cx in (0, 1, N - 1, N - 2)) and (y + cy in (0, 1, N - 1, N - 2)): p[cx + x, cy + y] = (0, 0, 0, 0)
    save(im, 'frame-' + name)
frame('gold', '#ffe98a', '#f0b434', '#a8651f', '#ff6a6a', '#b3242f')
frame('steel', '#d6d9f5', '#8c8fc4', '#4d4f86', '#7fe0ff', '#2f86c4')
def plate(name, L, M, D, hi, fill, lo):   # the talk box, the counters, the clock, the little notices: a thin metal line round a dark plate, corners cut in steps. 9 x 9, 3 a side
    L, M, D, hi, fill, lo = map(hx, (L, M, D, hi, fill, lo)); N = 9; im = Image.new('RGBA', (N, N), fill); p = im.load()
    for y in range(N):
        for x in range(N):
            a, b = min(x, N - 1 - x), min(y, N - 1 - y); d = min(a, b); top = y < N // 2 if a >= b else x < N // 2
            if d == 0: p[x, y] = (0, 0, 0, 0) if a + b < 2 else K
            elif d == 1: p[x, y] = K if a + b == 2 else M   # one flat colour all round (his ask, 23 Dec 2026: "remove the gradient on the stroke colour")
            elif d == 2: p[x, y] = M if a + b == 4 else hi if y == 2 else lo if y == N - 3 else fill
    save(im, 'plate-' + name)
    ix = [0, 1, 1, *range(2, N - 2), N - 2, N - 2, N - 1]; big = Image.new('RGBA', (len(ix),) * 2)   # -2: the talk box, its line twice as thick (his ask, the same day)
    for y, j in enumerate(ix):
        for x, i in enumerate(ix): big.putpixel((x, y), p[i, j])
    if name != 'steel': save(big, f'plate-{name}-2')
for n, c in {'gold': ('#ffe98a', '#f0b434', '#a8651f'), 'steel': ('#a9acdf', '#6f72ad', '#474a80'), 'red': ('#ff9a92', '#e23b4e', '#97203a'), 'green': ('#a5e8a0', '#4fb85a', '#2b7a49')}.items(): plate(n, *c, '#3a2f6b', '#211a45', '#17112f')
BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def ramp(name, cols, h, w=4):
    cs = [hx(c) for c in cols]; im = Image.new('RGBA', (w, h)); p = im.load()
    for y in range(h):
        f = y / (h - 1) * (len(cs) - 1); i = min(int(f), len(cs) - 2); t = f - i
        for x in range(w): p[x, y] = cs[i + (t > (BAY[y % 4][x % 4] + .5) / 16)]
    save(im, name)
ramp('inside', ['#43357f', '#33285f', '#261d4b', '#1d1639'], 88)
def shade(name, rows, h):   # see-through white or black, thinning out in dots: laid over any colour
    im = Image.new('RGBA', (4, h), (0, 0, 0, 0)); p = im.load()
    for y in range(h):
        for x in range(4):
            for (y0, y1, c, a) in rows:
                if min(y0, y1) <= y <= max(y0, y1):
                    t = abs(y - y0) / max(1, abs(y1 - y0))
                    if t < (BAY[y % 4][x] + .5) / 16: p[x, y] = c + (a,)
    save(im, name)
shade('plate', [(1, 9, (255, 255, 255), 46), (18, 11, (15, 11, 30), 70)], 19)
print(os.listdir('assets/ui'))
