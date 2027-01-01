"""THE FACES IN THE TALK BOXES (29 Dec 2026). Head and shoulders of everybody who says something, cut from the art they already have, on one small sheet:
assets/ui/faces.png, 28 x 26 each, ten to a row, in the order of the list in talkface.js. Also copies talkface.js to island/talkface.js (the 3D places use the very same file).
Somebody new talks?  Give them a colour in talkface.js, say where their picture is below, and run:  python -I tools/make_faces.py   (from the game folder)"""
import re, io, json, shutil
from PIL import Image
W, H = 28, 26
src = io.open('talkface.js', encoding='utf-8').read(); body = src[src.index('const P = {'):src.index("me: '#f6f3ff'}")]
KEYS = re.findall(r"(\w+): '#", re.sub(r'/\*.*?\*/', '', body))
I = lambda p: Image.open(p).convert('RGBA'); J = lambda p: json.load(open(p, encoding='utf-8'))
cut = lambda im, r: im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
isl = lambda n: cut(I(f'island/{n}.png'), J(f'island/{n}.json')['front'])
P = J('assets/pirate/pirate.json')['people']['rects']; R = J('assets/pirate/reveal.json')['rects']; S = J('assets/smug/smug.json')['people']['rects']; G = J('assets/reef/reef.json')['ghosts']; C = J('assets/npc/camp.json'); B = J('assets/bosses/bosses.json')
A = {'pip': lambda: I('assets/final/pip/front.png'), 'pipw': lambda: I('assets/final/pip/well-front.png'), 'blight': lambda: cut(I('assets/pirate/people.png'), P['blight/front']), 'rot': lambda: cut(I('assets/pirate/reveal.png'), R['blight/rot']),
     'hoarder': lambda: cut(I('assets/mine/hoarder/hoarder.png'), J('assets/mine/hoarder/hoarder.json')['hoarder']['front']), 'pete': lambda: cut(I('assets/pete/people.png'), J('assets/pete/pete.json')['people']['rects']['pete/front']),
     'postman': lambda: I('assets/creep/front.png'), 'digger': lambda: cut(I('assets/next/digger.png'), (0, 0, 40, 40))}
for n in (1, 2, 3): A[f'pqs{n}'] = lambda n=n: cut(I('assets/pirate/people.png'), P[f'surv{n}/front'])
for k in S: A['sm_' + k] = lambda k=k: cut(I('assets/smug/people.png'), S[k])
for k in ('capt', 'deck', 'nav', 'bosun'): A[k] = lambda k=k: cut(I('assets/reef/ghosts.png'), G[k + '0'])
AR = J('assets/npc/armory.json')
for k in ('willa', 'aldous'): A[k] = lambda k=k: cut(I(f'assets/npc/armory-{k}.png'), AR[k]['front'])
for k in ('quarter', 'cook', 'oldminer'): A[k] = lambda k=k: cut(I(f'assets/npc/camp-{k}.png'), C[k]['front'])
for i, k in enumerate(['lily', 'driver', 'oldwoman', 'fisherman', 'schoolboy', 'bride', 'miner', 'nurse', 'baker', 'farmer']): A[k] = lambda i=i: cut(I('assets/next/ghosts.png'), (0, i * 40, 40, 40))
BOSS = {'crabking': ('king', 'idleC'), 'crabrot': ('king', 'idle'), 'koral': ('koral', 'idle'), 'mon': ('mon', 'idle')}
def bust(im):
    a = im.getchannel('A').point(lambda v: 255 if v > 99 else 0); t = a.getbbox()[1]; x0, _, x1, _ = a.crop((0, t, im.width, min(im.height, t + 18))).getbbox()
    x = int((x0 + x1) / 2 - W / 2 + .5); out = Image.new('RGBA', (W, H)); out.paste(im.crop((x, t - 2, x + W, t - 2 + H)), (0, 0)); return out
def boss(k):   # the giants: a crab is known by its whole self, so all of it, small; the monster by his face
    who, pose = BOSS[k]; D = B[who]; r, r0 = D['f'][pose][0], D['f']['idle'][0]; im = cut(I('assets/bosses/' + D['sheet']), r)
    if who == 'mon': e = B['at'][who][0]['eyes']; cx = sum(q[0] for q in e) / 2 - r0[4] + r[4]; cy = sum(q[1] for q in e) / 2 - r0[5] + r[5]; w, h = 42, 39; x, y = round(cx) - w // 2, round(cy) - 24
    else: w = max(im.width, im.height * W / H); h = w * H / W; x, y = (im.width - w) / 2, im.height - h
    q = im.transform((round(w), round(h)), Image.AFFINE, (1, 0, round(x), 0, 1, round(y)), Image.NEAREST).resize((W, H), Image.BOX); q.putalpha(q.getchannel('A').point(lambda v: 255 if v > 110 else 0))
    return q
out = Image.new('RGBA', (W * 10, H * ((len(KEYS) + 9) // 10)))
for i, k in enumerate(KEYS): out.paste(boss(k) if k in BOSS else bust(A[k]() if k in A else isl(k)), (i % 10 * W, i // 10 * H))
out.save('assets/ui/faces.png', optimize=True); shutil.copyfile('talkface.js', 'island/talkface.js'); print(len(KEYS), 'faces', out.size)
