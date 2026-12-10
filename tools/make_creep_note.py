"""THE CREEPY MAN'S NOTE (9 Dec 2026, his ask: "make him drop a note when he leaves ... a pool of blood with a bone and the note on top of it ...
make these assets in nano banana 3 and make them transparent in nb3. make the note have blood stains on some corners/edges like a realistic note").

  src  ../mafia2-art/creep/note/pile-a.png   Nano Banana 3, background: transparent (no colour key): the blood pool, bone and folded note, from above
       ../mafia2-art/creep/note/note-a.png   Nano Banana 3, transparent: the blank blood-stained paper, flat and upright
       ../mafia2-art/creep/note/his-text.png HIS OWN "YOU'RE NEXT" art, used pixel for pixel on the paper
  out  assets/creep/pile.png (what lies on the ground), assets/creep/note.png (what you read when you pick it up)

Each AI picture: cut to what is solid, shrunk to game pixels (area average), solid-or-clear alpha, a small flat palette, darkest colour = the cast's navy.
Run from the mafia2 folder:  python -I tools/make_creep_note.py
"""
import numpy as np
from PIL import Image
SRC, OUT, NAVY = '../mafia2-art/creep/note/', 'assets/creep/', (1, 3, 46)

def cut(f, w, cols):
    im = Image.open(SRC + f).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()); h = round(im.height * w / im.width)
    a = np.asarray(im).astype(float); a[..., :3] *= a[..., 3:] / 255          # (premultiplied, so clear pixels do not bleed their colour in)
    s = np.asarray(Image.fromarray(a.astype(np.uint8)).resize((w, h), Image.BOX)).astype(float)
    al = s[..., 3]; rgb = np.where(al[..., None] > 0, s[..., :3] * 255 / np.maximum(al[..., None], 1), 0).clip(0, 255).astype(np.uint8)
    solid = al >= 128
    q = Image.fromarray(rgb).quantize(cols, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB'); o = np.asarray(q).copy()
    pal = np.unique(o[solid], axis=0); dark = pal[pal.astype(int).sum(1).argmin()]
    if dark.astype(int).sum() < 200 and dark[2] >= dark[0]: o[(o == dark).all(-1)] = NAVY
    return Image.fromarray(np.dstack([o, np.where(solid, 255, 0).astype(np.uint8)]))

pile = cut('pile-a.png', 20, 16); pile.save(OUT + 'pile.png')   # (his notes: too big on the floor at 38, and "still a huge bone and huge note compared to the character")
note = cut('note-a.png', 142, 32); t = Image.open(SRC + 'his-text.png').convert('RGBA')
note.alpha_composite(t, ((note.width - t.width) // 2, (note.height - t.height) // 2 - 2)); note.save(OUT + 'note.png')
sh = Image.new('RGBA', (note.width + pile.width + 12, note.height + 8), (70, 78, 110, 255)); sh.alpha_composite(note, (4, 4)); sh.alpha_composite(pile, (note.width + 8, 60)); sh.alpha_composite(Image.open('assets/creep/front.png').convert('RGBA'), (note.width + 8, 20))
sh.resize((sh.width * 4, sh.height * 4), Image.NEAREST).save(SRC + '_check.png'); print(pile.size, note.size, t.size)
