"""THE UI'S PIXELS FOR THE 3D PLACES (31 Dec 2026). uiart.js (the art of the menus) belongs to the main page; the 3D places run in a page of their own (island-test.html) and load island/uiarts.js.
That file is a copy, never edited by hand. RUN after every change to uiart.js, before tools/make_lab.py:   python -I tools/make_uiart.py"""
import io, os
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = io.open(os.path.join(G, 'uiart.js'), encoding='utf-8', newline='').read()
assert 'window.UIART' in s
io.open(os.path.join(G, 'island', 'uiarts.js'), 'w', encoding='utf-8', newline='').write('/* A COPY of ../uiart.js, made by tools/make_uiart.py. Change uiart.js, then run that. */\n' + s)
print('island/uiarts.js', len(s) // 1024, 'KB')
