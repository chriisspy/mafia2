"""THE DEEP OCEAN'S FISH (World Update 3, 1 Dec 2026): 14 catches for the sea, added to the END of assets/fishing/fish.png.
Art: Higgsfield Nano Banana Pro with the sheet of the game's OWN fish (../mafia2-art/fishing/new-fish/ref-fish-8x.png) as the image reference,
exactly like the 26 Nov batch; the sheets are kept as they came in ../mafia2-art/fishing/deep/ (several catches to a sheet, on flat magenta).
Cut by tools/make_new_fish.py's own functions (the sheet's pixel grid is found, the middle colour of every cell taken, the magenta cut away).
  ../mafia2-art/fishing/pl/<id>.png   one 48 x 32 picture each
  assets/fishing/fish.png             the first OLD cells are kept AS THEY ARE; these go on the end, in FISHES' order (fishing.js). ONLY ADD AT THE END.
REJECTED, angled or 3/4 views (his rule: straight side-on only): sheet-b's Cement Shoes (its block was a cube in perspective) and its Dumbo Octopus
(turned towards you): both redrawn flat on sheet-d. TOO BIG for a cell (drawn twice the length of our fish; halving them turned them to mush): the
viperfish, gulper eel, oarfish, coelacanth and whale of sheets a, b and c: redrawn at our size on sheet-e. Not used: the spare fish on sheets a, b
and c (fangtooth, nautilus, barreleye, football fish) and the second drawings on sheets d and e.
Run from the mafia2 folder:  python -I tools/make_deep_fish.py [check.png]
"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_new_fish as N

SRC = '../mafia2-art/fishing/deep/'; PL = '../mafia2-art/fishing/pl/'; OUT = 'assets/fishing/'
OLD = 44                      # the cells in fish.png before today (boot ... glimkoi): never redrawn here
NEW = ['lantern', 'hatchet', 'squid', 'viper', 'gulper', 'vampsquid', 'oarfish', 'cement', 'isopod', 'alcaprawn', 'scarfish', 'dumbo', 'coel', 'mobydon']
# id -> (sheet, its middle on the sheet as a share of the width and height, options: join = loose bits this close belong to it, crumbs = smaller bits go,
#   half = drawn at twice the size: every 2 x 2 block becomes one pixel and the dark line is put back round it)
PICK = {
    'lantern': ('sheet-a', .17, .17, {}), 'hatchet': ('sheet-a', .50, .17, {}), 'squid': ('sheet-a', .83, .17, {}), 'viper': ('sheet-e', .13, .15, {}),
    'gulper': ('sheet-e', .63, .15, {}), 'vampsquid': ('sheet-a', .81, .83, {}), 'oarfish': ('sheet-e', .37, .48, {}), 'cement': ('sheet-d', .74, .26, {}),
    'isopod': ('sheet-b', .83, .50, {}), 'alcaprawn': ('sheet-b', .16, .82, {'join': 3}), 'scarfish': ('sheet-b', .50, .82, {}), 'dumbo': ('sheet-d', .27, .73, {}),
    'coel': ('sheet-e', .63, .48, {}), 'mobydon': ('sheet-e', .37, .84, {'join': 2})}
PITCH = {'sheet-e': 11.475}     # the sheet's pixel size where the search lands on twice the true step (sheet-e's pixels are 11.475 wide, not 22.95)
SMALL = {}


def small(sheet):
    if sheet not in SMALL:
        a = np.asarray(Image.open(SRC + sheet + '.png').convert('RGB')); P = PITCH.get(sheet) or N.pitch_of(a); SMALL[sheet] = N.small_of(a, P); print(f'{sheet}: pixel size {P:.2f} -> {SMALL[sheet].shape[1]} x {SMALL[sheet].shape[0]}')
    return SMALL[sheet]


def main():
    got = {}
    for k in NEW:
        sheet, fx, fy, o = PICK[k]; c = N.blob_at(small(sheet), fx, fy, o.get('join', 0))
        if o.get('crumbs'): c = N.crumbs(c, o['crumbs'])
        if o.get('half'): c = N.halve(c)
        was = (c.shape[1], c.shape[0]); c, took = N.squeeze(c)
        got[k] = np.ascontiguousarray(c); print(f'{k:10} {sheet}  {was[0]} x {was[1]}' + (f'  -> {c.shape[1]} x {c.shape[0]} (took {took[1]} columns, {took[0]} rows)' if sum(took) else ''))
    old = np.asarray(Image.open(OUT + 'fish.png').convert('RGBA'))[:, :OLD * 48]; assert old.shape[1] == OLD * 48
    sheet = np.zeros((32, 48 * (OLD + len(NEW)), 4), np.uint8); sheet[:, :OLD * 48] = old
    for i, k in enumerate(NEW):
        c = N.cell(N.tidy(got[k])); Image.fromarray(c).save(PL + k + '.png'); sheet[:, (OLD + i) * 48:(OLD + i + 1) * 48] = c
    Image.fromarray(sheet).save(OUT + 'fish.png', optimize=True)
    if len(sys.argv) > 1:                                  # every catch, old and new, at game scale x4 on the catch card's blue
        n = OLD + len(NEW); cols = 8; K = 4; rows = (n + cols - 1) // cols
        sh = Image.new('RGBA', (cols * 48 * K, rows * 32 * K), (43, 79, 156, 255)); im = Image.fromarray(sheet)
        for i in range(n): sh.alpha_composite(im.crop((i * 48, 0, i * 48 + 48, 32)).resize((48 * K, 32 * K), Image.NEAREST), ((i % cols) * 48 * K, (i // cols) * 32 * K))
        sh.save(sys.argv[1])
    print('fish.png', sheet.shape[1] // 48, 'cells')


if __name__ == '__main__': main()
