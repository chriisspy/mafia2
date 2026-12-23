"""THE FULL GAME ON THE PHONE LAB (23 Dec 2026, his ask: "update the phone link/lab so i can play this full game on my phone in the testing lab").
Makes lab.html + lab/*.js out of the working files: the whole game as it is on this computer, on a page of its own next to the live one. The live game's files
(index.html, *.js in the root) are NOT touched by it, so they do not have to be pushed for him to try something.
  what is the lab's own:  the game's scripts (lab/), lab/version.txt, everything it remembers on the phone (keys start with "lab:"), its own signed-in nobody
  what it shares:         assets/, island/, island-test.html, sw.js   (island/ is only used by lab pages until the 3D world goes live)
It always runs as the lab does on this computer (LAB and LABLOCAL on): pretend coins, "Unlock all", the test tabs.
RUN:  python -I tools/asset_versions.py  then  python -I tools/make_lab.py   (from the game folder), then push lab.html lab/ island/ island-test.html island-lab.html and any new assets."""
import os, re, io
rd = lambda p: io.open(p, encoding='utf-8', newline='').read()
def wr(p, s): io.open(p, 'w', encoding='utf-8', newline='').write(s)
os.makedirs('lab', exist_ok=True)
h = rd('index.html')
def one(a, b):
    global h
    assert h.count(a) == 1, (h.count(a), a[:80]); h = h.replace(a, b)
names = sorted(set(re.findall(r"'([a-z0-9]+\.js)'", h)) - {'sw.js'})
names = [n for n in names if os.path.exists(n)]
assert len(names) > 55, len(names)
build = re.search(r"const BUILD='(\d+)';", h).group(1)
SHIM = """<meta name="robots" content="noindex,nofollow">
<style>#top{display:none!important}</style>
<script>/* the lab remembers things apart from the live game: same phone, other keys (the 3D world's own keys are shared with its pages) */
window.LABSTORE=(()=>{const K=k=>/^m2_(cam|again|hutin)$/.test(k)?k:'lab:'+k,L=window.localStorage;return{getItem:k=>L.getItem(K(k)),setItem:(k,v)=>L.setItem(K(k),v),removeItem:k=>L.removeItem(K(k))};})();</script>
"""
own = lambda s: re.sub(r'\blocalStorage\.(getItem|setItem|removeItem)\(', r'LABSTORE.\1(', s)
h = own(h)
assert 'localStorage' not in re.sub(r'/\*.*?\*/', '', h, flags=re.S), 'a use of localStorage the lab does not know'
h = re.sub(r"'([a-z0-9]+\.js)'", lambda m: "'lab/" + m[1] + "'" if m[1] in names else m[0], h)
one('src="icons.js', 'src="lab/icons.js')
one("fetch('version.txt?", "fetch('lab/version.txt?")
one("const LAB=/[?&]lab\\b/.test(location.search);", "const LAB=true;")
h, n = re.subn(r"const LABLOCAL=LAB&&/\^\(localhost[^\n]*?\.test\(location\.hostname\)", "const LABLOCAL=true", h); assert n == 1
one("getItem('m2lab_scene')||'cabin'", "getItem('m2lab_scene')||'town'")
one("name=nm?'p'+nm:'[DEFAULT]'", "name='lab'+(nm||'')")
one("(nm?firebase.initializeApp(FB_CFG,name):firebase.initializeApp(FB_CFG))", "firebase.initializeApp(FB_CFG,name)")
i = h.index('<title>'); h = h[:i] + SHIM + h[i:]
wr('lab.html', h)
for n in names + ['icons.js']:
    s = own(rd(n))
    if n == 'daynight.js':   # the time bar is here too, shut to a small clock until it is tapped
        a = "  document.body.appendChild(bar);const rg="; assert s.count(a) == 1
        s = s.replace(a, "  document.body.appendChild(bar);const st_=document.createElement('style');st_.textContent='#dnBar:not(.o)>*:not(:first-child){display:none!important}#dnBar:not(.o) #dnClock{min-width:0!important}#dnBar.o{left:50%!important}';document.head.appendChild(st_);bar.style.top='calc(2px + env(safe-area-inset-top))';bar.style.left='28%';bar.firstChild.addEventListener('click',()=>bar.classList.toggle('o'));const rg=")
        s, k = re.subn(r"const TEST=/[^\n]*?\.test\(location\.hostname\);", "const TEST=true;", s); assert k == 1
    wr('lab/' + n, s)
wr('lab/version.txt', build)
left = [n for n in names if re.search(r'\blocalStorage\b', re.sub(r'/\*.*?\*/|//[^\n]*', '', rd('lab/' + n), flags=re.S))]
print(len(names), 'scripts, build', build, '| still on the shared store:', left)
