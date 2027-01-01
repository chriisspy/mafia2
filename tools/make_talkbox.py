"""talkbox.js (the talk box) also runs in the 3D places: this copies it. RUN after a change: python -I tools/make_talkbox.py  (from the game folder)"""
import shutil
shutil.copyfile('talkbox.js', 'island/talkbox.js')
