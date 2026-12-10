"""THE GRAVEDIGGER (9 Dec 2026, "You're Next"): the same way as the bus ghosts (tools/make_ghosts.py): the cast's detective, on green at 12x, repainted by
Nano Banana 3 (mafia2-art/next/ghosts2/src3/digger.png), read back onto the game's pixels.
  python -I tools/make_digger.py   -> assets/next/digger.png (4 cells of 40 px: front, right, back, left; feet on the cell's bottom) + check sheet mafia2-art/next/_digger.png"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import make_pirate as mp
ART = '../mafia2-art/next/ghosts2/'; mp.ART = ART; V = ['front', 'right', 'back', 'left']; CELL = 40
P = mp.read_people3('digger.png', ['digger/' + v for v in V], 7, 10)
sheet = Image.new('RGBA', (CELL * 4, CELL)); chk = Image.new('RGBA', (5 * 40 + 8, 46), (60, 70, 110, 255)); cast = Image.open('assets/final/detective/front.png').convert('RGBA'); chk.alpha_composite(cast, (4 + (36 - cast.width) // 2, 44 - cast.height))
for i, v in enumerate(V):
    im = P['digger/' + v][0]; sheet.alpha_composite(im, (i * CELL + (CELL - im.width) // 2, CELL - im.height)); chk.alpha_composite(im, (44 + i * 40 + (36 - im.width) // 2, 44 - im.height)); print(v, im.size)
sheet.save('assets/next/digger.png'); chk.resize((chk.width * 5, chk.height * 5), Image.NEAREST).save('../mafia2-art/next/_digger.png')
